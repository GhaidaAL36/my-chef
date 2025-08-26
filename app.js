window.onload = function () {
  const gameContainer = document.querySelector(".game-container");
  const chefElm = document.querySelector(".chef");
  const fridgeBox = document.querySelector(".fridge-popup");

  const containerWidth = gameContainer.clientWidth;
  const chefWidth = chefElm.clientWidth;
  let position = 30;
  const chefToRight = "assets/chef.svg";
  const chefToLeft = "assets/chef-left.svg";
  const bgWidth = 4096;
  const ovenAfter = 1515;
  const ovenWidth = 640;
  const fridgeAfter = 3175;
  const fridgeWidth = 750;

  const scale = gameContainer.clientWidth / bgWidth;
  const ovenLeft = ovenAfter * scale;
  const ovenRight = ovenLeft + ovenWidth * scale;
  const fridgeLeft = fridgeAfter * scale;
  const fridgeRight = fridgeLeft + fridgeWidth * scale;

  chefElm.style.backgroundImage = `url(${chefToRight})`;

  let selectedItems = [];
  let ovenItems = [];
  let cookingTimer = null;
  let timeLeft = 0;
  let timerTotal = 0;

  const ringEl = document.getElementById("timer-ring");
  const handEl = document.getElementById("timer-hand");
  const timeEl = document.getElementById("timer-text");
  const timerBox = document.getElementById("game-timer");

  function fmt(t) {
    const m = Math.floor(t / 60);
    const s = t % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderTimer(t, total) {
    const pct = Math.max(0, Math.min(100, (t / total) * 100));
    ringEl.style.setProperty("--pct", pct);
    let color = "#22c55e";
    if (t <= total * 0.5) color = "#f59e0b";
    if (t <= total * 0.2) color = "#ef4444";
    ringEl.style.setProperty("--ring-color", color);
    const progress = 1 - t / total;
    const deg = progress * 360;
    handEl.style.transform = `translateX(-50%) rotate(${deg}deg)`;
    timeEl.textContent = fmt(Math.max(0, t));
    timerBox.classList.remove("pulse", "shake");
    if (t <= total * 0.5 && t > total * 0.2) {
      timerBox.classList.add("pulse");
    } else if (t <= total * 0.2 && t > 0) {
      timerBox.classList.add("shake");
    }
  }

  function positionTimer() {
    const scale = gameContainer.clientWidth / bgWidth;
    const ovenLeft = ovenAfter * scale;
    const ovenRight = ovenLeft + ovenWidth * scale;
    const ovenCenter = ovenLeft + (ovenWidth * scale) / 2;
    timerBox.style.left = ovenCenter - timerBox.offsetWidth / 2 + "px";
    timerBox.style.top = gameContainer.offsetHeight * 0.5 - 120 + "px";
  }

  positionTimer();

  window.addEventListener("resize", positionTimer);

  const meals = {
    BurgerMeal: ["breadSlice", "burgerSlice", "cheeseSlice", "lettuce"],
    EggToast: ["egg", "toast"],
    FriedEggs: ["egg"],
    HotDogMeal: ["hotDog", "toast"],
    kabsa: ["rice", "chicken" , "onion" , "tomato"],
    Fries: ["potato"],
    sandwich: ["toast", "cheeseSlice", "lettuce" , "tomato"],
    nodels: ["egg" , "nodelsRaw" , "green-onion" ],
    salad: ["cucamber" , "lettuce" , "tomato" , "onion" , "oilve"],
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      chefElm.style.backgroundImage = `url(${chefToRight})`;
      if (position + chefWidth < containerWidth) position += 20;
    } else if (e.key === "ArrowLeft") {
      chefElm.style.backgroundImage = `url(${chefToLeft})`;
      if (position > 0) position -= 20;
    }
    chefElm.style.left = position + "px";
  });

  document.addEventListener("keydown", (e) => {
    if (isChefOnFridge() && e.key === "Enter") {
      fridgeBox.classList.add("show");
    }
  });

  document.querySelector(".close-btn").addEventListener("click", () => {
    fridgeBox.classList.remove("show");
  });

  document.addEventListener("keydown", (e) => {
    if (isChefOnOven() && e.key === "Enter") {
      if (selectedItems.length > 0) {
        const item = selectedItems.shift();
        ovenItems.push(item);
        console.log("added", item);
        console.log(ovenItems);

        if (!cookingTimer) startCookingTimer();
      } else {
        console.log("no item");
      }
    }
  });

  function isChefOnOven() {
    return position + chefWidth > ovenLeft && position < ovenRight;
  }
  function isChefOnFridge() {
    return position + chefWidth > fridgeLeft && position < fridgeRight;
  }

  document.querySelectorAll(".fridge-item").forEach((item) => {
    item.addEventListener("click", () => {
      const itemType = item.dataset.item;
      const index = selectedItems.indexOf(itemType);
      if (index === -1) {
        selectedItems.push(itemType);
        item.style.opacity = 0.5;
      } else {
        selectedItems.splice(index, 1);
        item.style.opacity = 1;
      }
      console.log(selectedItems);
    });
  });

  function startCookingTimer(seconds = 30) {
    if (!ovenItems.length) return;

    clearInterval(cookingTimer);
    timerTotal = Math.max(1, seconds);
    timeLeft = timerTotal;

    timerBox.classList.add("show");
    renderTimer(timeLeft, timerTotal);

    cookingTimer = setInterval(() => {
      timeLeft--;
      renderTimer(timeLeft, timerTotal);

      if (timeLeft < 0) {
        clearInterval(cookingTimer);
        cookingTimer = null;
        timerBox.classList.remove("show");
        renderTimer(0, timerTotal);
        console.log("time end");

        showCookingResult();
      }
    }, 1000);
  }

  function checkMeal() {
    for (let mealName in meals) {
      const requiredItems = meals[mealName];
      if (arraysEqual(ovenItems, requiredItems)) {
        console.log("you made", mealName);
        return mealName;
      }
    }
    console.log("no meal");
    return null;
  }
  function arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    a = [...a].sort();
    b = [...b].sort();
    return a.every((val, index) => val === b[index]);
  }

  function showCookingResult() {
    if (!ovenItems.length) return;

    const resultBox = document.getElementById("result-box");
    resultBox.style.display = "block";
    const cookedItems = [...ovenItems];
    ovenItems = [];

    resultBox.innerHTML = `<img src="assets/cookingPot.svg" alt="Cooking..." class="cooking-pot">
     <div class="steam"></div>`;

    setTimeout(() => {
      const mealName = checkMealFromItems(cookedItems);

      if (mealName) {
        resultBox.innerHTML = `<img src="assets/${mealName}.svg" alt="${mealName}"><p>Delicious!</p>`;
      } else {
        resultBox.innerHTML = `<img src="assets/spoiledMeal.svg" alt="Spoiled Meal"><p>Spoiled ,Bad Chef</p>`;
      }

      setTimeout(() => {
        resultBox.style.display = "none";
        resultBox.innerHTML = "";
      }, 5000);
    }, 3000);
  }

  function checkMealFromItems(items) {
    for (let mealName in meals) {
      const requiredItems = meals[mealName];
      if (arraysEqual(items, requiredItems)) {
        console.log("you made", mealName);
        return mealName;
      }
    }
    console.log("no meal");
    return null;
  }

  function isLaptopOrDesktop() {
    const ua = navigator.userAgent.toLowerCase();
    const isMobile = /android|iphone|ipad|ipod|mobile|tablet/.test(ua);
    return !isMobile;
  }

  const popup = document.getElementById("errorPopup");

  if (!isLaptopOrDesktop()) {
    popup.classList.add("show");
  } else {
    popup.classList.remove("show");
  }
};
