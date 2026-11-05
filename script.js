(() => {
  "use strict";

  const spots = [
    { id: "cupnoodles", city: "yokohama", name: "カップヌードルミュージアム 横浜", area: "みなとみらい", genres: ["pop", "local"], description: "自分だけのカップヌードル作りも楽しめる、遊び心たっぷりのミュージアム。", price: 500, stay: 75, walk: 35, transit: 25, indoor: true, hours: "10:00–18:00（サンプル）", tags: ["体験", "屋内"] },
    { id: "redbrick", city: "yokohama", name: "横浜赤レンガ倉庫", area: "新港", genres: ["food", "shopping", "local"], description: "海辺の歴史ある建物で、ショップやカフェをのぞきながらひと休み。", price: 0, stay: 60, walk: 30, transit: 20, indoor: true, hours: "施設により異なる（要確認）", tags: ["カフェ", "お買いもの"] },
    { id: "yamashita", city: "yokohama", name: "山下公園", area: "山下町", genres: ["nature", "local"], description: "港の景色を眺めながら、予定の合間にのんびり深呼吸。", price: 0, stay: 40, walk: 45, transit: 25, indoor: false, hours: "終日（サンプル）", tags: ["港の景色", "のんびり"] },
    { id: "marine", city: "yokohama", name: "横浜マリンタワー", area: "山下町", genres: ["nature", "local"], description: "展望フロアから港町を見渡す、気分転換にもぴったりのスポット。", price: 1000, stay: 50, walk: 45, transit: 25, indoor: true, hours: "10:00–22:00（サンプル）", tags: ["展望", "屋内"] },
    { id: "chinatown", city: "yokohama", name: "横浜中華街", area: "山下町", genres: ["food", "shopping", "local"], description: "気になる味を少しずつ。食べ歩きや街歩きを楽しめるエリア。", price: 1200, stay: 60, walk: 40, transit: 25, indoor: false, hours: "店舗により異なる（要確認）", tags: ["食べ歩き", "街歩き"] },
    { id: "parco", city: "shibuya", name: "渋谷 PARCO", area: "宇田川町", genres: ["pop", "shopping", "food"], description: "ポップカルチャーやショップが集まる、推し活の寄り道候補。", price: 0, stay: 60, walk: 15, transit: 10, indoor: true, hours: "11:00–21:00（サンプル）", tags: ["推し活", "屋内"] },
    { id: "meiji", city: "shibuya", name: "明治神宮", area: "代々木", genres: ["nature", "local"], description: "木々に囲まれた参道を歩いて、街なかで静かな時間を。", price: 0, stay: 55, walk: 35, transit: 20, indoor: false, hours: "日の出–日の入り（要確認）", tags: ["散策", "自然"] },
    { id: "miyashita", city: "shibuya", name: "MIYASHITA PARK", area: "神宮前", genres: ["food", "shopping", "nature"], description: "カフェやショップを見たり、屋上でひと休みしたりできる複合施設。", price: 0, stay: 50, walk: 15, transit: 10, indoor: true, hours: "施設により異なる（要確認）", tags: ["カフェ", "屋上"] },
    { id: "hachiko", city: "shibuya", name: "渋谷の街とハチ公前", area: "渋谷駅前", genres: ["pop", "local"], description: "街の定番スポットをめぐりながら、気になるお店を探してみよう。", price: 0, stay: 35, walk: 10, transit: 5, indoor: false, hours: "終日（サンプル）", tags: ["街歩き", "写真"] },
    { id: "takeshita", city: "shibuya", name: "竹下通り", area: "原宿", genres: ["food", "shopping", "pop"], description: "にぎやかな通りでスイーツやショップをチェック。", price: 800, stay: 50, walk: 30, transit: 15, indoor: false, hours: "店舗により異なる（要確認）", tags: ["スイーツ", "お買いもの"] },
  ];

  const citySelect = document.querySelector("#city");
  const placeInput = document.querySelector("#current-place");
  const form = document.querySelector("#planner-form");
  const spotList = document.querySelector("#spot-list");
  const routeArea = document.querySelector("#route-area");
  const selectedIds = new Set();
  let latestPlan = null;
  let toastTimer;

  const cityDefaults = { yokohama: "横浜駅", shibuya: "渋谷駅" };

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
  }

  function getConditions() {
    const interests = [...document.querySelectorAll('input[name="interest"]:checked')].map((input) => input.value);
    const eventIn = Number(document.querySelector("#event-in").value) || null;
    const available = Number(document.querySelector("#available-time").value);
    return {
      city: citySelect.value,
      place: placeInput.value.trim(),
      available,
      budget: Number(document.querySelector("#budget").value),
      transport: document.querySelector("#transport").value,
      weather: document.querySelector("#weather").value,
      energy: document.querySelector("#energy").value,
      interests,
      eventIn,
      eventName: document.querySelector("#event-name").value.trim(),
      eventPlace: document.querySelector("#event-place").value.trim(),
    };
  }

  function routeLimit(conditions, timeChange = 0) {
    const limit = Math.max(0, conditions.available - timeChange);
    return conditions.eventIn ? Math.min(limit, Math.max(0, conditions.eventIn - 30)) : limit;
  }

  function travelTime(spot, conditions) {
    return spot[conditions.transport];
  }

  function transferTime(conditions) {
    return conditions.transport === "walk" ? 15 : 10;
  }

  function recommendationReason(spot, conditions) {
    const genreNames = {
      pop: "推し・ポップカルチャー",
      food: "カフェ・ごはん",
      local: "街の歴史・文化",
      nature: "公園・景色",
      shopping: "お買いもの",
    };
    const matched = spot.genres.filter((genre) => conditions.interests.includes(genre));
    if (matched.length) {
      return `${matched.map((genre) => genreNames[genre]).join("・")}への興味に合いそうです。`;
    }
    if ((conditions.weather === "rain" || conditions.weather === "hot") && spot.indoor) {
      return "屋内で過ごせるため、今日の天候でも立ち寄りやすい候補です。";
    }
    if (conditions.energy === "low") {
      return "移動と滞在が短めで、ゆっくり過ごしたい時に向いています。";
    }
    return "使える時間と予算に収まる、近場の候補です。";
  }

  function scoreSpot(spot, conditions, weather = conditions.weather) {
    const matches = spot.genres.filter((genre) => conditions.interests.includes(genre)).length;
    let score = matches * 4;
    if (conditions.interests.length === 0) score = 1;
    if (weather === "rain" && spot.indoor) score += 4;
    if (weather === "hot" && spot.indoor) score += 2;
    if (conditions.energy === "low" && spot.stay <= 60) score += 1;
    if (travelTime(spot, conditions) <= 20) score += 1;
    return score;
  }

  function getCandidates(conditions, options = {}) {
    const { weather = conditions.weather, excluded = new Set(), includeOutdoor = true } = options;
    const limit = routeLimit(conditions, options.timeChange || 0);
    return spots
      .filter((spot) => spot.city === conditions.city && !excluded.has(spot.id))
      .filter((spot) => spot.price <= conditions.budget)
      .filter((spot) => includeOutdoor || spot.indoor)
      .filter((spot) => conditions.energy !== "low" || spot.walk <= 35)
      .filter((spot) => travelTime(spot, conditions) + spot.stay <= limit)
      .map((spot) => ({ ...spot, score: scoreSpot(spot, conditions, weather) }))
      .sort((a, b) => b.score - a.score || (travelTime(a, conditions) + a.stay) - (travelTime(b, conditions) + b.stay))
      .slice(0, 5);
  }

  function renderSpots(candidates, conditions) {
    document.querySelector("#result-count").textContent = `候補 ${candidates.length} 件`;
    const empty = document.querySelector("#empty-state");
    empty.hidden = candidates.length > 0;
    spotList.hidden = candidates.length === 0;
    spotList.innerHTML = candidates.map((spot, index) => {
      const selected = selectedIds.has(spot.id);
      const travel = travelTime(spot, conditions);
      const fitLabel = index === 0 ? '<span class="fit-badge">好みにぴったり</span>' : "";
      return `
        <article class="spot-card${selected ? " is-selected" : ""}">
          <div class="spot-card-top">
            <span class="spot-number">${String(index + 1).padStart(2, "0")}</span>
            ${fitLabel}
          </div>
          <p class="spot-area">${escapeHTML(spot.area)} ・ ${spot.indoor ? "屋内" : "屋外"}</p>
          <h3>${escapeHTML(spot.name)}</h3>
          <p class="spot-description">${escapeHTML(spot.description)}</p>
          <p class="recommendation-reason"><span aria-hidden="true">✳</span> ${escapeHTML(recommendationReason(spot, conditions))}</p>
          <div class="spot-tags">${spot.tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}</div>
          <dl class="spot-details">
            <div><dt>目安料金</dt><dd>${spot.price === 0 ? "無料" : `約${spot.price.toLocaleString("ja-JP")}円`}</dd></div>
            <div><dt>滞在目安</dt><dd>約${spot.stay}分</dd></div>
            <div><dt>移動目安</dt><dd>約${travel}分</dd></div>
          </dl>
          <p class="hours-note">営業時間：${escapeHTML(spot.hours)}</p>
          <label class="select-spot">
            <input type="checkbox" data-spot="${spot.id}" ${selected ? "checked" : ""} />
            <span>${selected ? "ルートに追加済み" : "ここに行きたい"}</span>
          </label>
        </article>`;
    }).join("");
    updateSelectionStatus();
  }

  function updateSelectionStatus() {
    const count = selectedIds.size;
    const status = document.querySelector("#selection-status");
    status.textContent = count
      ? `${count}か所を選択中。順番と所要時間を確認できます。`
      : "候補を選ぶと、ここにルートを作成できます。";
    document.querySelector("#build-route").disabled = count === 0;
  }

  function selectedSpots() {
    return [...selectedIds].map((id) => spots.find((spot) => spot.id === id)).filter(Boolean);
  }

  function routeStats(route, conditions, timeChange = 0) {
    let elapsed = 0;
    let cost = 0;
    const stops = route.map((spot, index) => {
      const travel = index === 0 ? travelTime(spot, conditions) : transferTime(conditions);
      elapsed += travel;
      const arrival = elapsed;
      elapsed += spot.stay;
      cost += spot.price;
      return { spot, travel, arrival, leave: elapsed };
    });
    const limit = routeLimit(conditions, timeChange);
    return { stops, elapsed, cost, limit, feasible: elapsed <= limit };
  }

  function minutesLabel(minutes) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (!hours) return `約${rest}分`;
    return rest ? `約${hours}時間${rest}分` : `約${hours}時間`;
  }

  function renderRoute(route, conditions, options = {}) {
    const stats = routeStats(route, conditions, options.timeChange || 0);
    const target = document.querySelector(options.target || "#route-result");
    const appointment = conditions.eventIn
      ? `<div class="appointment-note"><span>このあとの予定</span><strong>${escapeHTML(conditions.eventName || "予定")} · ${escapeHTML(conditions.eventPlace || "場所未入力")}</strong><small>開始まで約${conditions.eventIn}分。移動用に30分を確保して計算しています。</small></div>`
      : "";

    if (!route.length) {
      target.innerHTML = `<div class="route-warning"><strong>行けそうなルートが見つかりませんでした</strong><p>条件を満たすスポットがありません。使える時間、予算、ジャンルを見直してください。</p></div>`;
      return stats;
    }

    const stopMarkup = stats.stops.map(({ spot, travel, arrival, leave }, index) => `
      <li class="route-stop">
        <span class="route-index">${String(index + 1).padStart(2, "0")}</span>
        <div class="route-stop-info">
          <strong>${escapeHTML(spot.name)}</strong>
          <span>${escapeHTML(spot.area)} ・ 到着目安 ${arrival}分後</span>
        </div>
        <span class="route-duration">移動${travel}分<br />滞在${spot.stay}分</span>
      </li>`).join("");
    const issue = stats.feasible
      ? `<div class="route-success"><span aria-hidden="true">✓</span> 予定時間内におさまる目安です</div>`
      : `<div class="route-warning"><strong>予定時間内に回りきれません</strong><p>移動と滞在の合計は${minutesLabel(stats.elapsed)}、使える時間は${minutesLabel(stats.limit)}です。${stats.elapsed - stats.limit}分不足するため、訪問先を減らしてください。</p></div>`;
    const sum = `<div class="route-summary"><div><span>移動＋滞在</span><strong>${minutesLabel(stats.elapsed)}</strong></div><div><span>スポット料金</span><strong>約${stats.cost.toLocaleString("ja-JP")}円</strong></div><div><span>出発地点</span><strong>${escapeHTML(conditions.place)}</strong></div></div>`;
    const dataCaveat = `<p class="route-caveat">時間・料金はサンプルの目安です。実際の経路・運行状況・営業時間は未確認です。料金に交通費・飲食代は含みません。</p>`;
    target.innerHTML = `${appointment}${issue}<ol class="route-list">${stopMarkup}</ol>${sum}${dataCaveat}`;
    return stats;
  }

  function makePlanB() {
    if (!latestPlan) return;
    const conditions = latestPlan.conditions;
    const type = document.querySelector("#change-type").value;
    let candidateRoute = [...latestPlan.route];
    let timeChange = 0;
    let weather = conditions.weather;
    let reason = "";
    let excluded = new Set();

    if (type === "rain") {
      weather = "rain";
      reason = "雨でも過ごしやすい屋内中心に変更";
      const outdoor = candidateRoute.find((spot) => !spot.indoor);
      if (outdoor) {
        candidateRoute = candidateRoute.filter((spot) => spot.id !== outdoor.id);
        excluded = new Set(candidateRoute.map((spot) => spot.id));
        const replacement = getCandidates(conditions, { weather, excluded, includeOutdoor: false })
          .find((spot) => candidateRoute.length === 0 || routeStats([...candidateRoute, spot], conditions).elapsed <= routeLimit(conditions));
        if (replacement) candidateRoute.push(replacement);
      }
    } else if (type === "time") {
      timeChange = 30;
      reason = "使える時間が30分短くなったため、短時間で回れるルートに変更";
      while (candidateRoute.length && routeStats(candidateRoute, conditions, timeChange).elapsed > routeLimit(conditions, timeChange)) {
        candidateRoute.pop();
      }
    } else {
      reason = "選んだスポットが休業のため、別の候補に変更";
      const closed = candidateRoute.pop();
      excluded = new Set(candidateRoute.map((spot) => spot.id));
      const replacement = getCandidates(conditions, { excluded })
        .find((spot) => routeStats([...candidateRoute, spot], conditions).elapsed <= routeLimit(conditions));
      if (replacement) candidateRoute.push(replacement);
      if (!closed) candidateRoute = [];
    }

    const result = document.querySelector("#planb-result");
    if (!candidateRoute.length || !routeStats(candidateRoute, conditions, timeChange).feasible) {
      result.innerHTML = `<div class="route-warning"><strong>条件に合う代替プランが見つかりません</strong><p>${escapeHTML(reason)}。無理に回れるルートは提案していません。使える時間や条件を見直してください。</p></div>`;
      return;
    }
    const eventInput = document.querySelector("#event-in");
    if (eventInput.value && !eventInput.checkValidity()) {
      eventInput.reportValidity();
      return;
    }

    const originalNames = new Set(latestPlan.route.map((spot) => spot.name));
    const newNames = new Set(candidateRoute.map((spot) => spot.name));
    const removed = [...originalNames].filter((name) => !newNames.has(name));
    const added = [...newNames].filter((name) => !originalNames.has(name));
    const differences = [
      ...removed.map((name) => `<span class="diff-removed">− ${escapeHTML(name)}</span>`),
      ...added.map((name) => `<span class="diff-added">＋ ${escapeHTML(name)}</span>`),
    ];
    const stats = renderRoute(candidateRoute, conditions, { target: "#planb-result", timeChange });
    result.insertAdjacentHTML("afterbegin", `<div class="planb-reason"><strong>${escapeHTML(reason)}</strong>${differences.length ? `<div class="plan-diff">${differences.join("")}</div>` : '<span class="same-plan">訪問先の変更はありません。</span>'}</div>`);
    if (!stats.feasible) {
      result.insertAdjacentHTML("afterbegin", `<p class="route-warning">この代替案も時間内に収まりません。無理なルートを避けるため、訪問先を減らしてください。</p>`);
    }
  }

  function recommend() {
    const conditions = getConditions();
    if (!conditions.place) {
      placeInput.focus();
      showToast("いまいる場所を入力してください。");
      return;
    }
    const plannedMinutes = routeLimit(conditions);
    const candidates = getCandidates(conditions);
    selectedIds.clear();
    latestPlan = null;
    routeArea.hidden = true;
    document.querySelector("#planb-result").innerHTML = '<p class="placeholder-copy">変化を選んで「代替プランを見る」を押してください。</p>';
    document.querySelector("#result-description").textContent = conditions.eventIn
      ? `「${conditions.place}」から、予定までの移動用30分を除いた約${plannedMinutes}分で楽しめる候補です。`
      : `「${conditions.place}」から、約${conditions.available}分・予算${conditions.budget.toLocaleString("ja-JP")}円以内の候補です。`;
    renderSpots(candidates, conditions);
    document.querySelector("#results").scrollIntoView({ behavior: "smooth", block: "start" });
    if (!candidates.length) showToast("条件に合う候補がありません。時間や予算を見直してみてください。");
  }

  citySelect.addEventListener("change", () => {
    placeInput.value = cityDefaults[citySelect.value];
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    recommend();
  });

  spotList.addEventListener("change", (event) => {
    const input = event.target.closest("input[data-spot]");
    if (!input) return;
    if (input.checked) selectedIds.add(input.dataset.spot);
    else selectedIds.delete(input.dataset.spot);
    const card = input.closest(".spot-card");
    card.classList.toggle("is-selected", input.checked);
    input.nextElementSibling.textContent = input.checked ? "ルートに追加済み" : "ここに行きたい";
    updateSelectionStatus();
  });

  document.querySelector("#build-route").addEventListener("click", () => {
    const conditions = getConditions();
    const route = selectedSpots();
    const stats = routeStats(route, conditions);
    latestPlan = { route, conditions };
    routeArea.hidden = false;
    renderRoute(route, conditions);
    document.querySelector("#planb-result").innerHTML = '<p class="placeholder-copy">変化を選んで「代替プランを見る」を押してください。</p>';
    routeArea.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!stats.feasible) showToast("選択した場所は時間内に回りきれません。訪問先を減らしてください。");
  });

  document.querySelector("#make-planb").addEventListener("click", makePlanB);

  form.addEventListener("change", (event) => {
    if (event.target.name === "interest") {
      event.target.closest(".interest-chip").classList.toggle("checked", event.target.checked);
    }
  });

  document.querySelectorAll(".interest-chip input").forEach((input) => {
    input.closest(".interest-chip").classList.toggle("checked", input.checked);
  });

  recommend();
})();
