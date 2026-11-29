    // ==============================================
    // KITCHEN SUITE: SUB-TABS, MEAL PLANNER & SHOPPING
    // ==============================================
    function switchKitchenSubTab(subTab) {
      state.kitchenSubTab = subTab;
      ['pantry', 'planner', 'shopping'].forEach(t => {
        const view = document.getElementById(`kitchen-view-${t}`);
        const btn = document.getElementById(`kitchen-subtab-btn-${t}`);
        if (view) view.classList.toggle('hidden', t !== subTab);
        if (btn) {
          if (t === subTab) {
            btn.className = "flex-1 sm:flex-initial whitespace-nowrap min-w-0 px-2 sm:px-3.5 py-2 rounded-xl font-bold bg-pastel-butter text-dark-base transition flex items-center justify-center gap-1 shadow-sm";
          } else {
            btn.className = "flex-1 sm:flex-initial whitespace-nowrap min-w-0 px-2 sm:px-3.5 py-2 rounded-xl font-semibold text-slate-400 hover:text-white transition flex items-center justify-center gap-1";
          }
        }
      });

      const hintEl = document.getElementById('kitchen-subtab-hint');
      if (hintEl) {
        if (subTab === 'pantry') hintEl.textContent = "🥫 Keep an accurate stock of food on hand to prevent duplicate purchases";
        else if (subTab === 'planner') hintEl.textContent = "🗓️ Plan recipes for the week; FocusFlow detects missing ingredients automatically";
        else hintEl.textContent = "🛒 Interactive in-store checklist; 1 tap moves purchased groceries to Pantry";
      }

      if (subTab === 'pantry') renderPantry();
      else if (subTab === 'planner') renderWeeklyMealPlan();
      else if (subTab === 'shopping') renderShoppingList();

      updateShoppingBadges();
      if (window.lucide) lucide.createIcons();
    }

    function renderKitchen() {
      const activeSub = state.kitchenSubTab || 'pantry';
      renderPantry();
      renderWeeklyMealPlan();
      renderShoppingList();
      switchKitchenSubTab(activeSub);
    }

    function togglePantryFiltersDrawer() {
      const panel = document.getElementById('pantry-filters-panel');
      const btn = document.getElementById('btn-toggle-pantry-filters');
      if (!panel) return;
      const willOpen = panel.classList.contains('hidden');
      panel.classList.toggle('hidden', !willOpen);
      if (btn) {
        btn.className = willOpen
          ? "h-9 px-3 rounded-xl bg-pastel-mint/15 border border-pastel-mint/40 text-pastel-mint text-xs font-bold flex items-center gap-1.5 transition shrink-0"
          : "h-9 px-3 rounded-xl bg-dark-base border border-dark-border text-slate-300 hover:text-white hover:border-pastel-mint/40 text-xs font-semibold flex items-center gap-1.5 transition shrink-0";
      }
    }

    function renderPantryFilterPills() {
      const zoneRow = document.getElementById('pantry-filter-row-zones');
      const formatRow = document.getElementById('pantry-filter-row-formats');
      const typeRow = document.getElementById('pantry-filter-row-types');

      const activeZone = state.pantryZoneFilter || 'all';
      const activeFmt = state.pantryFormatFilter || 'all';
      const activeType = state.pantryTypeFilter || 'all';

      const pillCls = (isActive, extra = '') => isActive
        ? 'px-2.5 py-1 rounded-xl font-bold bg-pastel-mint text-dark-base transition text-[11px] shadow-sm'
        : `px-2.5 py-1 rounded-xl bg-dark-base border ${extra || 'border-dark-border text-slate-300'} hover:text-white transition text-[11px]`;

      if (zoneRow) {
        const zones = typeof PANTRY_ZONES !== 'undefined' ? PANTRY_ZONES : [];
        zoneRow.innerHTML = `<span class="text-slate-400 font-semibold text-[11px] mr-1">Zone:</span>` +
          `<button type="button" onclick="setPantryZoneFilter('all')" id="btn-pzone-all" class="${pillCls(activeZone === 'all')}">All Zones</button>` +
          zones.map(z => `<button type="button" onclick="setPantryZoneFilter('${z.id}')" id="btn-pzone-${z.id}" class="${pillCls(activeZone === z.id)}">${z.icon} ${z.label}</button>`).join('');
      }

      if (formatRow) {
        const formats = typeof PANTRY_FORMATS !== 'undefined' ? PANTRY_FORMATS : [];
        formatRow.innerHTML = `<span class="text-slate-400 font-semibold text-[11px] mr-1">Format:</span>` +
          `<button type="button" onclick="setPantryFormatFilter('all')" id="btn-pformat-all" class="${pillCls(activeFmt === 'all')}">All Formats</button>` +
          formats.map(f => `<button type="button" onclick="setPantryFormatFilter('${f.id}')" id="btn-pformat-${f.id}" class="${pillCls(activeFmt === f.id)}">${f.icon} ${f.label}</button>`).join('');
      }

      if (typeRow) {
        const types = typeof PANTRY_FOOD_TYPES !== 'undefined' ? PANTRY_FOOD_TYPES : [];
        typeRow.innerHTML = `<span class="text-slate-400 font-semibold text-[11px] mr-1">Food:</span>` +
          `<button type="button" onclick="setPantryTypeFilter('all')" id="btn-ptype-all" class="${pillCls(activeType === 'all')}">All Types</button>` +
          types.map(t => `<button type="button" onclick="setPantryTypeFilter('${t.id}')" id="btn-ptype-${t.id}" class="${pillCls(activeType === t.id)}">${t.icon} ${t.shortLabel || t.label}</button>`).join('') +
          `<button type="button" onclick="setPantryTypeFilter('expiring')" id="btn-ptype-expiring" class="${pillCls(activeType === 'expiring', 'border-rose-500/40 text-rose-300')}">⚠️ Expiring</button>`;
      }
    }

    function switchPantryViewGroup(mode) {
      state.pantryViewGroup = mode;
      const btnZone = document.getElementById('btn-pantry-view-zone');
      const btnType = document.getElementById('btn-pantry-view-type');
      const btnFormat = document.getElementById('btn-pantry-view-format');
      const btnMulti = document.getElementById('btn-pantry-view-multifilter');
      const gridZone = document.getElementById('pantry-grid-zone');
      const gridType = document.getElementById('pantry-grid-type');
      const gridFormat = document.getElementById('pantry-grid-format');
      const panelMulti = document.getElementById('pantry-multifilter-panel');

      const activeBtnClass = "flex-1 sm:flex-initial justify-center whitespace-nowrap min-w-0 px-2 sm:px-3 py-1.5 rounded-xl font-bold bg-pastel-mint text-dark-base shadow-sm transition flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs";
      const inactiveBtnClass = "flex-1 sm:flex-initial justify-center whitespace-nowrap min-w-0 px-2 sm:px-3 py-1.5 rounded-xl font-semibold text-slate-300 hover:text-white transition flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs";
      const multiActiveClass = "px-2 sm:px-2.5 py-1 rounded-lg font-bold bg-pastel-mint text-dark-base shadow-sm transition whitespace-nowrap flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs";
      const multiInactiveClass = "px-2 sm:px-2.5 py-1 rounded-lg font-semibold text-slate-300 hover:text-white transition whitespace-nowrap flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs";

      if (btnZone) btnZone.className = (mode === 'zone') ? activeBtnClass : inactiveBtnClass;
      if (btnType) btnType.className = (mode === 'type') ? activeBtnClass : inactiveBtnClass;
      if (btnFormat) btnFormat.className = (mode === 'format') ? activeBtnClass : inactiveBtnClass;
      if (btnMulti) btnMulti.className = (mode === 'multifilter') ? multiActiveClass : multiInactiveClass;

      if (panelMulti) {
        panelMulti.classList.toggle('hidden', mode !== 'multifilter');
      }

      if (gridZone) gridZone.classList.toggle('hidden', mode === 'type' || mode === 'format');
      if (gridType) gridType.classList.toggle('hidden', mode !== 'type');
      if (gridFormat) gridFormat.classList.toggle('hidden', mode !== 'format');

      saveAppState();
      renderPantry();
    }

    function setPantryZoneFilter(zone) {
      state.pantryZoneFilter = zone;
      renderPantryFilterPills();
      renderPantry();
    }

    function setPantryTypeFilter(type) {
      state.pantryTypeFilter = type;
      renderPantryFilterPills();
      renderPantry();
    }

    function setPantryFormatFilter(fmt) {
      state.pantryFormatFilter = fmt;
      renderPantryFilterPills();
      renderPantry();
    }

    function filterPantryByStorage(filter) {
      setPantryZoneFilter(filter);
    }

    // Quick common staple 1-tap adder
    function quickAddStapleToPantry(name, category, storage) {
      if (!Array.isArray(state.pantry)) state.pantry = [];
      const clean = name.trim();
      const existing = state.pantry.find(p => p.name.toLowerCase() === clean.toLowerCase());
      if (existing) {
        existing.amount = (existing.amount || 1) + 1;
        alertBox(`Incremented "${clean}" quantity to ${existing.amount}.`, "Pantry Restocked");
      } else {
        state.pantry.push({
          id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: clean,
          category: category || 'produce',
          storage: storage || 'fridge',
          amount: 1,
          unit: clean.includes('Dozen') ? 'carton' : (clean.includes('Oil') ? 'bottle' : 'item'),
          dateAdded: new Date().toISOString().split('T')[0]
        });
        alertBox(`Added "${clean}" to your pantry!`, "Pantry Stocked");
      }
      saveAppState();
      renderPantry();
      playChime('bell');
    }

        // ==============================================
    // EXPANDABLE KITCHEN HEADER SEARCH BAR
    // ==============================================
    function getMealSectionLabel(sectionKey = 'dinner') {
      const map = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snacks: 'Snacks' };
      return map[sectionKey] || 'Dinner';
    }

    function updateKitchenSearchContextUI() {
      const bar = document.getElementById('kitchen-search-context-bar');
      const label = document.getElementById('kitchen-search-context-label');
      const resetBtn = document.getElementById('btn-kitchen-search-reset');
      const leftBtn = document.getElementById('btn-kitchen-search-leftovers');
      const input = document.getElementById('kitchen-food-search-input');

      const target = state.kitchenSearchTarget || { mode: 'pantry', section: 'dinner' };
      const isMealPlan = target.mode === 'mealplan';

      if (bar) bar.classList.toggle('hidden', !isMealPlan);
      if (label) {
        if (isMealPlan) {
          const weekLabel = (state.activeMealPlanWeek || 'thisWeek') === 'nextWeek' ? 'Next Week' : 'This Week';
          label.textContent = `Adding to: ${weekLabel} -> ${getMealSectionLabel(target.section)} (+ adds in 1 tap, row opens card)`;
        } else {
          label.textContent = 'Adding to: Pantry';
        }
      }
      if (resetBtn) resetBtn.classList.toggle('hidden', !isMealPlan);
      if (leftBtn) leftBtn.classList.toggle('hidden', !(isMealPlan && (target.section === 'dinner' || target.section === 'lunch')));
      if (input) {
        input.placeholder = isMealPlan
          ? `Search recipes or foods to add to ${getMealSectionLabel(target.section)}...`
          : 'Search food, recipes, or USDA (e.g. Sliced Almonds, Tofu, German Pancakes)...';
      }
    }

    function resetKitchenSearchTargetToPantry() {
      state.kitchenSearchTarget = { mode: 'pantry', section: 'dinner' };
      updateKitchenSearchContextUI();
      const input = document.getElementById('kitchen-food-search-input');
      if (input && input.value.trim()) {
        searchWholeFoodsForPantry(input.value);
      } else {
        const box = document.getElementById('kitchen-search-suggestions');
        if (box) {
          box.classList.add('hidden');
          box.innerHTML = '';
        }
      }
    }

    function quickAddLeftoverFromSearch() {
      ensureMealPlanWeeks();
      const target = state.kitchenSearchTarget || { mode: 'mealplan', section: 'dinner' };
      const section = target.section || 'dinner';
      const week = state.activeMealPlanWeek || 'thisWeek';
      state.mealPlanWeeks[week][section].push({
        id: `mp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: 'Leftovers',
        ingredients: [],
        isLeftovers: true
      });
      saveAppState();
      renderWeeklyMealPlan();
      collapseKitchenHeaderSearch();
      playChime('bell');
    }

    function expandKitchenHeaderSearch(options = null) {
      const container = document.getElementById('kitchen-expanded-search-container');
      const input = document.getElementById('kitchen-food-search-input');
      if (options && options.mode) {
        state.kitchenSearchTarget = {
          mode: options.mode,
          section: options.section || 'dinner'
        };
      } else if (!state.kitchenSearchTarget) {
        state.kitchenSearchTarget = {
          mode: (state.kitchenSubTab === 'planner') ? 'mealplan' : 'pantry',
          section: 'dinner'
        };
      }
      updateKitchenSearchContextUI();
      if (container) {
        container.classList.remove('hidden');
        if (options && options.mode === 'mealplan') {
          container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (input) {
          input.focus();
          searchWholeFoodsForPantry(input.value || '');
        }
      }
    }

    function collapseKitchenHeaderSearch() {
      const container = document.getElementById('kitchen-expanded-search-container');
      const box = document.getElementById('kitchen-search-suggestions');
      const input = document.getElementById('kitchen-food-search-input');
      if (container) container.classList.add('hidden');
      if (box) {
        box.classList.add('hidden');
        box.innerHTML = '';
      }
      if (input) input.value = '';
    }

    function onKitchenSearchKeydown(event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        const activeResults = state._activeSearchResults || [];
        if (activeResults.length > 0) {
          // Open verification dialog for the top match so user can review amount, macros & storage
          openVerifyFoodModalBeforeAdding(0);
        } else {
          // No match: open Create Choice popup so user can decide what to create
          const input = document.getElementById('kitchen-food-search-input');
          const val = input ? input.value.trim() : '';
          if (val) {
            openCreateChoiceModal(val);
          }
        }
      } else if (event.key === 'Escape') {
        collapseKitchenHeaderSearch();
      }
    }

    function addCustomPantryItemFromInput() {
      const input = document.getElementById('kitchen-food-search-input');
      if (!input) return;
      const val = (input.value || '').trim();
      if (!val) return;

      // 1. Check if unified food or recipe database has a close match (e.g. "Apple", "German Pancakes", "Rolled Oats")
      const unifiedMatches = (typeof getUnifiedFoodOrMeal === 'function') ? getUnifiedFoodOrMeal(val) : [];
      const match = (typeof findClosestUsdaFood === 'function') ? findClosestUsdaFood(val) : null;
      const refItem = unifiedMatches[0] || null;

      if (refItem) {
        addFoodMatchToPantry(refItem);
        return;
      }

      if (match) {
        addFoodMatchToPantry({
          name: match.name,
          category: match.category || 'produce',
          kcal: match.kcal,
          protein: match.protein,
          carbs: match.carbs,
          fat: match.fat,
          fiber: match.fiber || 0,
          sugar: match.sugar || 0,
          satFat: match.satFat || 0,
          sodium: match.sodium || 0,
          water: match.water || 0,
          serving: match.serving || '1 serving',
          servingGrams: match.servingGrams || 100,
          verifiedNutrients: match.verifiedNutrients || {},
          micros: match.micros || {},
          isVerified: Boolean(match.isVerified),
          source: 'USDA'
        });
        return;
      }

      // 2. Fallback to smart categorization if no direct database match
      let cat = 'produce';
      if (/chicken|beef|meat|egg|salmon|fish|protein|yogurt|milk|cheese|tofu|turkey|bacon/i.test(val)) cat = 'protein';
      else if (/rice|oat|quinoa|bread|pasta|cereal|flour|noodle|tortilla|bagel/i.test(val)) cat = 'grains';
      else if (/oil|sauce|dressing|condiment|nut|seed|spice|salt|pepper|vinegar|honey|syrup|butter/i.test(val)) cat = 'condiments';

      const storage = (cat === 'protein' || cat === 'produce') ? 'fridge' : 'shelf';
      const defaultGrams = (cat === 'protein') ? 112 : ((cat === 'produce') ? 150 : 50);

      const estMicros = (typeof estimateMicronutrientsForFood === 'function')
        ? estimateMicronutrientsForFood(cat, 120, 5, 15, 3, val, defaultGrams)
        : {};

      if (!Array.isArray(state.pantry)) state.pantry = [];
      state.pantry.push({
        id: `p-${Date.now()}`,
        name: val,
        category: cat,
        storage: storage,
        stockStatus: 'have',
        useMeFirst: false,
        useMeFirstNote: '',
        amount: 1,
        unit: 'item',
        serving: '1 serving',
        servingGrams: defaultGrams,
        dateAdded: new Date().toISOString().split('T')[0],
        kcal: cat === 'protein' ? 180 : (cat === 'produce' ? 50 : 130),
        protein: cat === 'protein' ? 24 : 1.5,
        carbs: cat === 'grains' ? 26 : (cat === 'produce' ? 12 : 2),
        fat: cat === 'condiments' ? 14 : (cat === 'protein' ? 6 : 0.5),
        fiber: cat === 'produce' ? 3 : (cat === 'grains' ? 2 : 0),
        sugar: cat === 'produce' ? 8 : 1,
        satFat: cat === 'protein' ? 2 : 0.2,
        sodium: 45,
        water: cat === 'produce' ? 85 : 10,
        verifiedNutrients: {},
        isVerified: false,
        sourceBadge: '~ Clinical Estimate',
        nutrition: {
          kcal: cat === 'protein' ? 180 : (cat === 'produce' ? 50 : 130),
          protein: cat === 'protein' ? 24 : 1.5,
          carbs: cat === 'grains' ? 26 : (cat === 'produce' ? 12 : 2),
          fat: cat === 'condiments' ? 14 : (cat === 'protein' ? 6 : 0.5),
          fiber: cat === 'produce' ? 3 : (cat === 'grains' ? 2 : 0),
          sugar: cat === 'produce' ? 8 : 1,
          satFat: cat === 'protein' ? 2 : 0.2,
          sodium: 45,
          water: cat === 'produce' ? 85 : 10,
          serving: '1 serving',
          servingGrams: defaultGrams,
          verifiedNutrients: {},
          micros: estMicros
        }
      });

      input.value = '';
      const box = document.getElementById('kitchen-search-suggestions');
      if (box) box.classList.add('hidden');

      saveAppState();
      renderPantry();
      playChime('bell');
      alertBox(`Added "${val}" to ${storage === 'fridge' ? 'Fridge' : 'Pantry Shelf'}!`, "Item Added");
    }

    function changePantryItemAmount(id, delta) {
      if (!Array.isArray(state.pantry)) return;
      const item = state.pantry.find(p => p.id === id);
      if (!item) return;

      const current = parseFloat(item.amount) || 1;
      const u = (item.unit || '').toLowerCase();

      // Smart delta: 25g if grams and >= 25, else 1
      let stepDelta = delta;
      if (u === 'g' && Math.abs(delta) === 1 && (current > 25 || (current === 25 && delta < 0))) {
        stepDelta = delta * 25;
      }

      const next = Math.max(0, Math.round((current + stepDelta) * 100) / 100);
      item.amount = next;

      if (next === 0) {
        if (confirm(`You're out of "${item.name}"! Would you like to add it to your Shopping List?`)) {
          addPantryItemToShoppingList(item.id);
        }
      }

      saveAppState();
      renderPantry();
    }

    function togglePantryItemStorage(id) {
      const item = (state.pantry || []).find(p => p.id === id);
      if (!item) return;
      const cycle = { fridge: 'frozen', frozen: 'counter', counter: 'shelf', shelf: 'fridge' };
      item.storage = cycle[item.storage || 'fridge'] || 'fridge';
      saveAppState();
      renderPantry();
      playChime('bell');
    }

    function addPantryItemToShoppingList(pantryId) {
      const item = (state.pantry || []).find(p => p.id === pantryId);
      if (!item) return;

      if (!Array.isArray(state.shoppingList)) state.shoppingList = [];
      const exists = state.shoppingList.find(s => s.name.toLowerCase() === item.name.toLowerCase() && !s.checked);
      if (exists) {
        alertBox(`"${item.name}" is already on your shopping list!`, "Already on List");
        return;
      }

      state.shoppingList.push({
        id: `shop-${Date.now()}`,
        name: item.name,
        quantity: item.unit ? `1 ${item.unit}` : '1 pack',
        category: item.category || 'condiments',
        checked: false,
        source: 'Pantry Low'
      });

      saveAppState();
      updateShoppingBadges();
      playChime('bell');
      alertBox(`Added "${item.name}" to your Shopping List!`, "Added to Groceries");
    }

    // ==============================================
    // ZERO-PREDICTION MEAL PLANNER ("THIS WEEK" vs "NEXT WEEK")
    // ==============================================
    const MEAL_PLAN_SECTIONS = [
      { key: 'breakfast', label: 'Breakfast', icon: '🌅', colorClass: 'text-pastel-butter', borderClass: 'border-pastel-butter/30' },
      { key: 'lunch', label: 'Lunch', icon: '🥪', colorClass: 'text-pastel-sky', borderClass: 'border-pastel-sky/30' },
      { key: 'dinner', label: 'Dinner', icon: '🍲', colorClass: 'text-pastel-coral', borderClass: 'border-pastel-coral/30' },
      { key: 'snacks', label: 'Snacks', icon: '🍎', colorClass: 'text-pastel-mint', borderClass: 'border-pastel-mint/30' }
    ];

    const ROUGH_WEEK_DAYS = [
      { key: 'mon', label: 'Mon' },
      { key: 'tue', label: 'Tue' },
      { key: 'wed', label: 'Wed' },
      { key: 'thu', label: 'Thu' },
      { key: 'fri', label: 'Fri' },
      { key: 'sat', label: 'Sat' },
      { key: 'sun', label: 'Sun' }
    ];

    const expandedMealPlanCardIds = new Set();
    let openMealSectionAddForm = null;
    let roughWeekGlanceOpen = false;
    let mealPlannerSwipeBound = false;

    function ensureMealPlanWeeks() {
      if (!state.activeMealPlanWeek || (state.activeMealPlanWeek !== 'thisWeek' && state.activeMealPlanWeek !== 'nextWeek')) {
        state.activeMealPlanWeek = 'thisWeek';
      }
      if (!state.mealPlanWeeks || typeof state.mealPlanWeeks !== 'object') {
        state.mealPlanWeeks = {};
      }
      ['thisWeek', 'nextWeek'].forEach(wk => {
        if (!state.mealPlanWeeks[wk] || typeof state.mealPlanWeeks[wk] !== 'object') {
          state.mealPlanWeeks[wk] = { breakfast: [], lunch: [], dinner: [], snacks: [] };
        }
        MEAL_PLAN_SECTIONS.forEach(sec => {
          if (!Array.isArray(state.mealPlanWeeks[wk][sec.key])) {
            state.mealPlanWeeks[wk][sec.key] = [];
          }
        });
      });
      if (!Array.isArray(state.dinnerGlanceFedDays)) {
        state.dinnerGlanceFedDays = [];
      }
    }

    function cleanIngredientLabel(rawIng) {
      return (rawIng || '')
        .toLowerCase()
        .replace(/^[0-9\/.\s]+(cup|tbsp|tsp|can|clove|slice|handful|scoop|oz|lb|g|ml)s?\s+/i, '')
        .trim();
    }

    function getIngredientPantryMatch(ingredientText) {
      const cleanIng = cleanIngredientLabel(ingredientText);
      if (!cleanIng) return { matchedItem: null, stockStatus: 'missing' };

      const matchedItem = (state.pantry || []).find(p => {
        const pn = (p.genericName || p.name || '').toLowerCase().trim();
        const rawPn = (p.name || '').toLowerCase().trim();
        return (pn && (pn.includes(cleanIng) || cleanIng.includes(pn))) ||
               (rawPn && (rawPn.includes(cleanIng) || cleanIng.includes(rawPn)));
      }) || null;

      if (!matchedItem) return { matchedItem: null, stockStatus: 'missing' };
      return { matchedItem, stockStatus: getPantryStockStatus(matchedItem) };
    }

    function switchMealPlanWeek(weekKey) {
      if (weekKey !== 'thisWeek' && weekKey !== 'nextWeek') return;
      state.activeMealPlanWeek = weekKey;
      openMealSectionAddForm = null;
      saveAppState();
      renderWeeklyMealPlan();
    }

    function promoteNextWeekToThisWeek() {
      ensureMealPlanWeeks();
      const nw = state.mealPlanWeeks.nextWeek;
      state.mealPlanWeeks.thisWeek = {
        breakfast: nw.breakfast.map(m => ({ ...m, ingredients: [...(m.ingredients || [])] })),
        lunch: nw.lunch.map(m => ({ ...m, ingredients: [...(m.ingredients || [])] })),
        dinner: nw.dinner.map(m => ({ ...m, ingredients: [...(m.ingredients || [])] })),
        snacks: nw.snacks.map(m => ({ ...m, ingredients: [...(m.ingredients || [])] }))
      };
      // Carry over Breakfast, Lunch, Snacks, and any Leftovers in Dinner; clear only Next Week's 1-2 cooked dinners
      state.mealPlanWeeks.nextWeek.dinner = nw.dinner
        .filter(m => Boolean(m.isLeftovers))
        .map(m => ({ ...m, ingredients: [...(m.ingredients || [])] }));

      state.activeMealPlanWeek = 'thisWeek';
      openMealSectionAddForm = null;
      saveAppState();
      renderWeeklyMealPlan();
      playChime('bell');
      alertBox("Moved Next Week into This Week! Your standing Breakfast, Lunch, Snacks, and Leftovers stayed ready in Next Week.", "New Week Ready");
    }

    function initMealPlannerSwipe() {
      if (mealPlannerSwipeBound) return;
      const container = document.getElementById('meal-planner-4section-view');
      if (!container) return;
      mealPlannerSwipeBound = true;

      let startX = 0;
      let startY = 0;
      container.addEventListener('touchstart', e => {
        if (!e.touches || e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }, { passive: true });

      container.addEventListener('touchend', e => {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          if (dx < 0 && state.activeMealPlanWeek !== 'nextWeek') switchMealPlanWeek('nextWeek');
          else if (dx > 0 && state.activeMealPlanWeek !== 'thisWeek') switchMealPlanWeek('thisWeek');
        }
      }, { passive: true });
    }

    function toggleMealPlanCardExpand(section, itemId) {
      const key = `${section}:${itemId}`;
      if (expandedMealPlanCardIds.has(key)) expandedMealPlanCardIds.delete(key);
      else expandedMealPlanCardIds.add(key);
      renderWeeklyMealPlan();
    }

    function toggleMealSectionAddForm(section) {
      expandKitchenHeaderSearch({ mode: 'mealplan', section: section || 'dinner' });
    }

    function addSearchMatchToMealPlan(idx, overrideSection = null) {
      const list = state._activeSearchResults || [];
      const m = list[idx];
      if (!m) return;
      ensureMealPlanWeeks();
      const target = state.kitchenSearchTarget || { mode: 'mealplan', section: 'dinner' };
      const section = overrideSection || target.section || 'dinner';
      const week = state.activeMealPlanWeek || 'thisWeek';
      if (!Array.isArray(state.mealPlanWeeks[week][section])) {
        state.mealPlanWeeks[week][section] = [];
      }

      const cleanTitle = (m.name || m.title || 'Planned Meal').replace(/\s*\([0-9]+[^)]*\)/g, '').trim();
      const linkedRecipeId = m.recipeId || (m.type === 'recipe' ? m.id : null) || null;
      const ingredients = Array.isArray(m.ingredients) && m.ingredients.length > 0
        ? [...m.ingredients]
        : [cleanTitle];

      state.mealPlanWeeks[week][section].push({
        id: `mp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: cleanTitle,
        recipeId: linkedRecipeId,
        ingredients,
        kcal: m.kcal != null ? m.kcal : (m.nutrition?.kcal ?? null),
        serving: m.serving || m.nutrition?.serving || null,
        servingGrams: m.servingGrams || m.nutrition?.servingGrams || null,
        nutrition: m.nutrition || null,
        isLeftovers: m.type === 'leftover'
      });

      saveAppState();
      renderWeeklyMealPlan();
      collapseKitchenHeaderSearch();
      playChime('bell');
    }

    function openMealNutritionBreakdown(sectionKey, itemId) {
      ensureMealPlanWeeks();
      const week = state.activeMealPlanWeek || 'thisWeek';
      const list = (state.mealPlanWeeks[week] && state.mealPlanWeeks[week][sectionKey]) || [];
      const meal = list.find(m => m.id === itemId);
      if (!meal) return;

      if (meal.recipeId && typeof viewRecipeDetails === 'function') {
        const allRecipes = (state.recipes || []).concat(typeof familyCookbookDatabase !== 'undefined' ? familyCookbookDatabase : []);
        if (allRecipes.some(r => r.id === meal.recipeId)) {
          viewRecipeDetails(meal.recipeId);
          return;
        }
      }

      if (typeof viewCustomMealNutritionDetails === 'function') {
        viewCustomMealNutritionDetails(meal);
      }
    }

    function addRecipeToMealSection(section, recipeId) {
      if (!recipeId) return;
      ensureMealPlanWeeks();
      const recipe = (state.recipes || []).find(r => r.id === recipeId);
      if (!recipe) return;

      const week = state.activeMealPlanWeek || 'thisWeek';
      state.mealPlanWeeks[week][section].push({
        id: `mp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: recipe.title,
        recipeId: recipe.id,
        ingredients: Array.isArray(recipe.ingredients) ? [...recipe.ingredients] : [],
        isLeftovers: false
      });
      openMealSectionAddForm = null;
      saveAppState();
      renderWeeklyMealPlan();
      playChime('bell');
    }

    function addCustomMealOption(section, isLeftovers = false) {
      ensureMealPlanWeeks();
      const week = state.activeMealPlanWeek || 'thisWeek';
      const titleInput = document.getElementById(`meal-add-title-${section}`);
      const ingsInput = document.getElementById(`meal-add-ings-${section}`);

      let title = titleInput ? titleInput.value.trim() : '';
      if (isLeftovers && !title) title = 'Leftovers';
      if (!title) {
        alertBox("Type a meal name first (or pick a saved recipe above).", "Meal Name Needed");
        return;
      }

      const rawIngs = (!isLeftovers && ingsInput) ? ingsInput.value : '';
      const ingredients = rawIngs
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      state.mealPlanWeeks[week][section].push({
        id: `mp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: title,
        ingredients: ingredients,
        isLeftovers: Boolean(isLeftovers)
      });

      openMealSectionAddForm = null;
      saveAppState();
      renderWeeklyMealPlan();
      playChime('bell');
    }

    function removeMealPlanOption(section, itemId) {
      ensureMealPlanWeeks();
      const week = state.activeMealPlanWeek || 'thisWeek';
      state.mealPlanWeeks[week][section] = (state.mealPlanWeeks[week][section] || []).filter(m => m.id !== itemId);
      expandedMealPlanCardIds.delete(`${section}:${itemId}`);
      saveAppState();
      renderWeeklyMealPlan();
    }

    function markPantryLeftoverOut(pantryId) {
      const item = (state.pantry || []).find(p => p.id === pantryId);
      if (!item) return;
      item.stockStatus = 'out';
      item.amount = 0;
      item.useMeFirst = false;
      saveAppState();
      renderPantry();
      renderWeeklyMealPlan();
    }

    function cycleMealPlanPantryStatus(pantryId) {
      cyclePantryStockStatus(pantryId);
      renderWeeklyMealPlan();
    }

    function inferShoppingCategory(cleanIng) {
      if (/chicken|beef|meat|egg|salmon|fish|protein|yogurt|milk|cheese|tofu|turkey/i.test(cleanIng)) return 'protein';
      if (/rice|oat|quinoa|bread|pasta|cereal|flour|tortilla|granola/i.test(cleanIng)) return 'grains';
      if (/oil|sauce|dressing|condiment|spice|salt|pepper|vinegar|honey|cinnamon|hummus/i.test(cleanIng)) return 'condiments';
      return 'produce';
    }

    function pushIngredientToShoppingList(rawIng, sourceLabel) {
      if (!Array.isArray(state.shoppingList)) state.shoppingList = [];
      const cleanIng = cleanIngredientLabel(rawIng) || (rawIng || '').trim().toLowerCase();
      if (!cleanIng) return false;
      const already = state.shoppingList.some(s => (s.name || '').toLowerCase() === cleanIng && !s.checked);
      if (already) return false;

      state.shoppingList.push({
        id: `shop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: rawIng,
        quantity: '1',
        category: inferShoppingCategory(cleanIng),
        checked: false,
        source: sourceLabel || 'Meal Plan'
      });
      return true;
    }

    function addSingleIngredientToShoppingList(encodedName, encodedSource = 'Meal%20Plan') {
      const rawName = decodeURIComponent(encodedName || '');
      const sourceLabel = decodeURIComponent(encodedSource || 'Meal%20Plan');
      if (!rawName) return;

      const added = pushIngredientToShoppingList(rawName, sourceLabel);
      saveAppState();
      renderShoppingList();
      updateShoppingBadges();
      playChime('bell');
      alertBox(
        added ? `Added "${rawName}" to your Shopping List!` : `"${rawName}" is already on your Shopping List.`,
        added ? "Added to Shopping" : "Already on List"
      );
    }

    function addMissingFromMealOption(section, itemId) {
      ensureMealPlanWeeks();
      const week = state.activeMealPlanWeek || 'thisWeek';
      const meal = (state.mealPlanWeeks[week][section] || []).find(m => m.id === itemId);
      if (!meal || !Array.isArray(meal.ingredients)) return;

      let addedCount = 0;
      meal.ingredients.forEach(ing => {
        const { stockStatus } = getIngredientPantryMatch(ing);
        if (stockStatus === 'low' || stockStatus === 'out' || stockStatus === 'missing') {
          if (pushIngredientToShoppingList(ing, meal.title)) addedCount++;
        }
      });

      saveAppState();
      renderShoppingList();
      updateShoppingBadges();
      playChime('bell');
      alertBox(
        addedCount > 0
          ? `Added ${addedCount} needed ingredient${addedCount === 1 ? '' : 's'} for "${meal.title}" to your Shopping List!`
          : `All ingredients for "${meal.title}" are already stocked or on your list.`,
        addedCount > 0 ? "Added to Shopping" : "All Set"
      );
    }

    function toggleRoughWeekGlance() {
      roughWeekGlanceOpen = !roughWeekGlanceOpen;
      renderWeeklyMealPlan();
    }

    function toggleDinnerFedDay(dayKey) {
      ensureMealPlanWeeks();
      const idx = state.dinnerGlanceFedDays.indexOf(dayKey);
      if (idx >= 0) state.dinnerGlanceFedDays.splice(idx, 1);
      else state.dinnerGlanceFedDays.push(dayKey);
      saveAppState();
      renderWeeklyMealPlan();
    }

    function launchDinnerInReverseChef(section, itemId) {
      ensureMealPlanWeeks();
      const week = state.activeMealPlanWeek || 'thisWeek';
      const meal = (state.mealPlanWeeks[week][section] || []).find(m => m.id === itemId);
      if (!meal) return;

      if (typeof openReverseChefFromKitchen === 'function') openReverseChefFromKitchen();
      if (typeof goToReverseChefStep === 'function') goToReverseChefStep(2);
      if (typeof sendSousChefQuickPrompt === 'function') {
        const ingText = (meal.ingredients && meal.ingredients.length > 0)
          ? ` using: ${meal.ingredients.join(', ')}`
          : '';
        sendSousChefQuickPrompt(`Guide me step-by-step like a beginner to cook "${meal.title}"${ingText}. Include prep first, plain heat levels, visual doneness cues, and cleanup checkpoints.`);
      }
    }

    function renderMealCardHtml(sectionKey, meal, isAutoPantryLeftover = false) {
      const isExpanded = !meal.isLeftovers && Array.isArray(meal.ingredients) && meal.ingredients.length > 0 && expandedMealPlanCardIds.has(`${sectionKey}:${meal.id}`);
      const canExpand = !meal.isLeftovers && Array.isArray(meal.ingredients) && meal.ingredients.length > 0;

      let ingStatusCounts = { have: 0, need: 0 };
      let expandedBodyHtml = '';

      if (canExpand) {
        const rows = meal.ingredients.map(ing => {
          const { matchedItem, stockStatus } = getIngredientPantryMatch(ing);
          const isNeeded = (stockStatus === 'low' || stockStatus === 'out' || stockStatus === 'missing');
          if (isNeeded) ingStatusCounts.need++;
          else ingStatusCounts.have++;

          let pillText = 'Need';
          let pillCls = 'bg-dark-elevated border-dark-border text-slate-400';
          if (stockStatus === 'have') {
            pillText = 'Have';
            pillCls = 'bg-pastel-mint/15 border-pastel-mint/40 text-pastel-mint hover:bg-pastel-mint/25';
          } else if (stockStatus === 'half') {
            pillText = 'Half';
            pillCls = 'bg-pastel-sky/15 border-pastel-sky/40 text-pastel-sky hover:bg-pastel-sky/25';
          } else if (stockStatus === 'low') {
            pillText = 'Low';
            pillCls = 'bg-pastel-butter/15 border-pastel-butter/40 text-pastel-butter hover:bg-pastel-butter/25';
          } else if (stockStatus === 'out') {
            pillText = 'Out';
            pillCls = 'bg-pastel-coral/15 border-pastel-coral/40 text-pastel-coral hover:bg-pastel-coral/25';
          }

          const pillHtml = matchedItem
            ? `<button type="button" onclick="event.stopPropagation(); cycleMealPlanPantryStatus('${matchedItem.id}')" class="${pillCls} border font-bold px-2 py-0.5 rounded-lg font-mono text-[10px] transition active:scale-95" title="Tap to update pantry status">${pillText}</button>`
            : `<span class="${pillCls} border font-bold px-2 py-0.5 rounded-lg font-mono text-[10px]">${pillText}</span>`;

          const shopBtnHtml = isNeeded
            ? `<button type="button" onclick="event.stopPropagation(); addSingleIngredientToShoppingList('${encodeURIComponent(ing)}', '${encodeURIComponent(meal.title)}')" class="px-2 py-0.5 rounded-lg bg-pastel-sky/15 hover:bg-pastel-sky/25 border border-pastel-sky/40 text-pastel-sky text-[10px] font-bold flex items-center gap-1 transition" title="Add to Shopping List">
                 <i data-lucide="shopping-cart" class="w-3 h-3"></i>
                 <span>+ Shop</span>
               </button>`
            : '';

          return `
            <div class="flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg bg-dark-surface/70 border border-dark-border/60 text-[11px]">
              <span class="text-slate-200 truncate">${ing}</span>
              <div class="flex items-center gap-1.5 shrink-0">
                ${shopBtnHtml}
                ${pillHtml}
              </div>
            </div>
          `;
        }).join('');

        if (isExpanded) {
          const addMissingBtn = ingStatusCounts.need > 0
            ? `<button type="button" onclick="event.stopPropagation(); addMissingFromMealOption('${sectionKey}', '${meal.id}')" class="px-2.5 py-1.5 rounded-xl bg-pastel-sky/15 hover:bg-pastel-sky/25 border border-pastel-sky/40 text-pastel-sky font-bold text-[11px] flex items-center gap-1 transition">
                 <i data-lucide="shopping-cart" class="w-3 h-3"></i>
                 <span>Add ${ingStatusCounts.need} Needed</span>
               </button>`
            : '';
          const cookNowBtn = sectionKey === 'dinner'
            ? `<button type="button" onclick="event.stopPropagation(); launchDinnerInReverseChef('${sectionKey}', '${meal.id}')" class="px-2.5 py-1.5 rounded-xl bg-pastel-coral hover:bg-rose-300 text-dark-base font-bold text-[11px] flex items-center gap-1 transition">
                 <i data-lucide="chef-hat" class="w-3 h-3"></i>
                 <span>Cook Now</span>
               </button>`
            : '';

          expandedBodyHtml = `
            <div class="pt-2.5 mt-2 border-t border-dark-border/70 space-y-1.5" onclick="event.stopPropagation()">
              ${rows}
              ${(addMissingBtn || cookNowBtn) ? `
                <div class="flex items-center justify-end gap-2 pt-1 flex-wrap">
                  ${addMissingBtn}
                  ${cookNowBtn}
                </div>
              ` : ''}
            </div>
          `;
        }
      }

      const leftoverBadge = meal.isLeftovers
        ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold shrink-0">Leftovers</span>`
        : '';

      const statusSummaryChip = canExpand
        ? (ingStatusCounts.need > 0
            ? `<span class="text-[10px] font-mono text-pastel-butter shrink-0">${ingStatusCounts.need} need</span>`
            : `<span class="text-[10px] font-mono text-pastel-mint shrink-0">ready</span>`)
        : '';

      const nutritionBtnHtml = (!isAutoPantryLeftover && !meal.isLeftovers)
        ? `<button type="button" onclick="event.stopPropagation(); openMealNutritionBreakdown('${sectionKey}', '${meal.id}')" class="text-slate-400 hover:text-pastel-lavender p-1 rounded-lg hover:bg-dark-elevated transition shrink-0" title="View nutrition breakdown &amp; ingredient contributors">
             <i data-lucide="pie-chart" class="w-3.5 h-3.5"></i>
           </button>`
        : '';

      const actionRightHtml = isAutoPantryLeftover
        ? `<button type="button" onclick="event.stopPropagation(); markPantryLeftoverOut('${meal.pantryId}')" class="text-[10px] px-2 py-0.5 rounded-lg bg-dark-elevated hover:bg-rose-950/40 border border-dark-border text-slate-400 hover:text-rose-300 transition shrink-0" title="Mark leftovers finished in Pantry">Mark Out</button>`
        : `${nutritionBtnHtml}
           <button type="button" onclick="event.stopPropagation(); removeMealPlanOption('${sectionKey}', '${meal.id}')" class="text-slate-500 hover:text-rose-400 p-0.5 shrink-0" title="Remove meal">
             <i data-lucide="x" class="w-3.5 h-3.5"></i>
           </button>`;

      return `
        <div ${canExpand ? `onclick="toggleMealPlanCardExpand('${sectionKey}', '${meal.id}')"` : ''} class="p-3 rounded-xl bg-dark-base border border-dark-border ${canExpand ? 'hover:border-pastel-mint/40 cursor-pointer' : ''} transition shadow-sm">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0 flex-1">
              ${canExpand ? `<i data-lucide="${isExpanded ? 'chevron-down' : 'chevron-right'}" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>` : ''}
              <span class="text-xs font-semibold text-slate-100 truncate">${meal.title}</span>
              ${leftoverBadge}
            </div>
            <div class="flex items-center gap-2 shrink-0">
              ${statusSummaryChip}
              ${actionRightHtml}
            </div>
          </div>
          ${expandedBodyHtml}
        </div>
      `;
    }

    function renderWeeklyMealPlan() {
      ensureMealPlanWeeks();
      initMealPlannerSwipe();

      const activeWeek = state.activeMealPlanWeek || 'thisWeek';
      const btnThis = document.getElementById('btn-mealweek-thisWeek');
      const btnNext = document.getElementById('btn-mealweek-nextWeek');
      const subtitleEl = document.getElementById('mealweek-subtitle');
      const promoteBtn = document.getElementById('btn-promote-next-week');

      const activeTabCls = "px-4 py-2 rounded-xl font-bold bg-pastel-mint text-dark-base shadow-sm transition flex items-center justify-center gap-1.5 whitespace-nowrap";
      const inactiveTabCls = "px-4 py-2 rounded-xl font-semibold text-slate-400 hover:text-white transition flex items-center justify-center gap-1.5 whitespace-nowrap";

      if (btnThis) btnThis.className = activeWeek === 'thisWeek' ? activeTabCls : inactiveTabCls;
      if (btnNext) btnNext.className = activeWeek === 'nextWeek' ? activeTabCls : inactiveTabCls;
      if (subtitleEl) {
        subtitleEl.textContent = activeWeek === 'thisWeek'
          ? 'Locked-in meals & leftovers on hand'
          : 'Flexible ideas for your next grocery trip';
      }
      if (promoteBtn) promoteBtn.classList.toggle('hidden', activeWeek !== 'nextWeek');

      const container = document.getElementById('meal-planner-4section-view');
      if (!container) return;

      const weekData = state.mealPlanWeeks[activeWeek];
      const recipes = state.recipes || [];

      // Auto-sync Pantry Leftovers (non-Out items with category 'leftovers' or format 'cooked') on This Week
      const autoLeftovers = activeWeek === 'thisWeek'
        ? (state.pantry || [])
            .filter(p => getPantryStockStatus(p) !== 'out' && ((p.category || '').toLowerCase() === 'leftovers' || (p.format || '').toLowerCase() === 'cooked'))
            .map(p => ({ id: `auto-lo-${p.id}`, pantryId: p.id, title: p.genericName || p.name, ingredients: [], isLeftovers: true }))
        : [];

      container.innerHTML = MEAL_PLAN_SECTIONS.map(sec => {
        const manualMeals = weekData[sec.key] || [];
        const includeLeftovers = (sec.key === 'dinner' || sec.key === 'lunch') ? autoLeftovers : [];
        const cardsHtml = [
          ...includeLeftovers.map(m => renderMealCardHtml(sec.key, m, true)),
          ...manualMeals.map(m => renderMealCardHtml(sec.key, m, false))
        ].join('');

        const dinnerExtrasHtml = sec.key === 'dinner' ? `
          <div class="flex flex-wrap items-center justify-between gap-2 pb-1">
            <button type="button" onclick="suggestDinnersFromUseMeFirst()" class="px-2.5 py-1.5 rounded-xl bg-pastel-coral/15 hover:bg-pastel-coral/25 border border-pastel-coral/40 text-pastel-coral font-bold text-[11px] flex items-center gap-1.5 transition">
              <i data-lucide="flame" class="w-3.5 h-3.5 shrink-0"></i>
              <span>Suggest With Use Me First</span>
            </button>
            <button type="button" onclick="toggleRoughWeekGlance()" class="px-2.5 py-1.5 rounded-xl bg-dark-base border border-dark-border text-slate-400 hover:text-white text-[11px] font-semibold flex items-center gap-1 transition">
              <i data-lucide="${roughWeekGlanceOpen ? 'chevron-down' : 'chevron-right'}" class="w-3 h-3"></i>
              <span>Rough Week Glance</span>
            </button>
          </div>
          ${roughWeekGlanceOpen ? `
            <div class="p-2.5 rounded-xl bg-dark-base border border-dark-border/80 space-y-2 text-[11px]">
              <span class="text-slate-400 block">Tap any nights you already know you are fed (optional — no math required):</span>
              <div class="grid grid-cols-7 gap-1">
                ${ROUGH_WEEK_DAYS.map(d => {
                  const isFed = state.dinnerGlanceFedDays.includes(d.key);
                  return `<button type="button" onclick="toggleDinnerFedDay('${d.key}')" class="py-1.5 rounded-lg border font-semibold text-[10px] transition ${isFed ? 'bg-pastel-mint/20 border-pastel-mint/50 text-pastel-mint' : 'bg-dark-elevated border-dark-border text-slate-400 hover:text-white'}">${d.label}</button>`;
                }).join('')}
              </div>
            </div>
          ` : ''}
        ` : '';

        return `
          <div class="bg-dark-surface border ${sec.borderClass} rounded-2xl p-4 space-y-3 shadow-md flex flex-col">
            <div class="flex items-center justify-between border-b border-dark-border pb-2.5">
              <span class="text-sm font-bold ${sec.colorClass} flex items-center gap-1.5">
                <span>${sec.icon}</span>
                <span>${sec.label}</span>
              </span>
              <button type="button" onclick="toggleMealSectionAddForm('${sec.key}')" class="px-2.5 py-1 rounded-xl bg-dark-base hover:bg-dark-elevated border border-dark-border text-slate-200 hover:text-pastel-mint font-bold text-[11px] flex items-center gap-1 transition">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                <span>Add</span>
              </button>
            </div>
            ${dinnerExtrasHtml}
            <div class="space-y-2">
              ${cardsHtml || `<p class="text-[11px] text-slate-500 py-2 text-center">Nothing listed yet — tap + Add anytime.</p>`}
            </div>
          </div>
        `;
      }).join('');

      if (window.lucide) lucide.createIcons();
    }

    // [Shopping List Engine moved to js/shopping.js]

    // ==============================================
    // TIME & DURATION HELPERS (START / END SYNC)
    // ==============================================
    function timeToMinutes(timeStr) {
      if (!timeStr) return 0;
      const [h, m] = timeStr.split(':').map(Number);
      return (h * 60) + (m || 0);
    }

    function minutesToTime(totalMins) {
      const norm = ((totalMins % 1440) + 1440) % 1440;
      const hh = String(Math.floor(norm / 60)).padStart(2, '0');
      const mm = String(norm % 60).padStart(2, '0');
      return `${hh}:${mm}`;
    }

    function getEndTimeFromStartAndDuration(startTime, durationMins) {
      return minutesToTime(timeToMinutes(startTime) + (parseInt(durationMins, 10) || 30));
    }

    function getDurationFromStartAndEnd(startTime, endTime) {
      let diff = timeToMinutes(endTime) - timeToMinutes(startTime);
      if (diff <= 0) diff += 1440;
      return Math.max(5, diff);
    }

    function formatDurationFriendly(mins) {
      const m = parseInt(mins, 10) || 0;
      if (m < 60) return `${m}m`;
      const hrs = Math.floor(m / 60);
      const rem = m % 60;
      return rem === 0 ? `${hrs}h` : `${hrs}h ${rem}m`;
    }

    function onNewEventTimeChange(changedField) {
      const startEl = document.getElementById('new-event-start');
      const endEl = document.getElementById('new-event-end');
      const durEl = document.getElementById('new-event-duration');
      if (!startEl || !endEl || !durEl) return;

      if (changedField === 'start' || changedField === 'duration') {
        endEl.value = getEndTimeFromStartAndDuration(startEl.value, durEl.value);
      } else if (changedField === 'end') {
        durEl.value = getDurationFromStartAndEnd(startEl.value, endEl.value);
      }
    }

    function onEditEventTimeChange(changedField) {
      const startEl = document.getElementById('edit-event-start');
      const endEl = document.getElementById('edit-event-end');
      const durEl = document.getElementById('edit-event-duration');
      if (!startEl || !endEl || !durEl) return;

      if (changedField === 'start' || changedField === 'duration') {
        endEl.value = getEndTimeFromStartAndDuration(startEl.value, durEl.value);
      } else if (changedField === 'end') {
        durEl.value = getDurationFromStartAndEnd(startEl.value, endEl.value);
      }
    }

    function setEditEventDuration(mins) {
      const durEl = document.getElementById('edit-event-duration');
      if (durEl) {
        durEl.value = mins;
        onEditEventTimeChange('duration');
      }
    }

    function setNewEventDuration(mins) {
      const durEl = document.getElementById('new-event-duration');
      if (durEl) {
        durEl.value = mins;
        if (typeof onNewEventTimeChange === 'function') {
          onNewEventTimeChange('duration');
        }
      }
    }

    function togglePasswordLinkBox(expand) {
      state.passwordBoxUserExpanded = !!expand;
      const collapsed = document.getElementById('ff-link-password-collapsed');
      const expanded = document.getElementById('ff-link-password-expanded');
      if (collapsed) collapsed.classList.toggle('hidden', !!expand);
      if (expanded) expanded.classList.toggle('hidden', !expand);
    }

    // 4. Event Tools Hub: Magic ToDo, Estimator, Reverse Chef
        state.editEventEntryType = 'both';
    function setEditEventEntryType(type) {
      state.editEventEntryType = type;
      ['planned', 'reality', 'both'].forEach(t => {
        const btn = document.getElementById(`btn-edit-entry-${t}`);
        if (!btn) return;
        if (t === type) {
          btn.className = "py-1.5 px-2 rounded-xl bg-pastel-mint/20 border-2 border-pastel-mint text-pastel-mint font-bold text-center transition";
        } else {
          btn.className = "py-1.5 px-2 rounded-xl border border-dark-border text-slate-400 font-semibold text-center transition";
        }
      });
    }

    function openEventToolsModal(eventId) {
      const ev = state.events.find(e => e.id === eventId);
      if (!ev) return;
      state.activeEventModal = ev;

      const endTime = getEndTimeFromStartAndDuration(ev.startTime, ev.duration);
      const timeRangeFriendly = `${formatTimeAmPm(ev.startTime)} – ${formatTimeAmPm(endTime)} (${formatDurationFriendly(ev.duration)})`;

      document.getElementById('tool-modal-title').textContent = ev.title;
      document.getElementById('tool-modal-time').textContent = timeRangeFriendly;
      document.getElementById('tool-modal-tag').textContent = (ev.category || 'focus').toUpperCase();
      document.getElementById('user-good-enough-input').value = ev.goodEnough || '';

      // Populate Read-Only Details View
      const detailsTime = document.getElementById('view-details-time-range');
      const detailsCatBadge = document.getElementById('view-details-category-badge');
      const detailsLocRow = document.getElementById('view-details-location-row');
      const detailsMapsLink = document.getElementById('view-details-maps-link');
      const detailsLocText = document.getElementById('view-details-location-text');
      const detailsGoodRow = document.getElementById('view-details-goodenough-row');
      const detailsGoodText = document.getElementById('view-details-goodenough-text');
      const detailsNotesRow = document.getElementById('view-details-notes-row');
      const detailsNotesText = document.getElementById('view-details-notes-text');

      if (detailsTime) detailsTime.textContent = timeRangeFriendly;
      if (detailsCatBadge) {
        detailsCatBadge.textContent = (ev.category || 'focus').toUpperCase();
        const catInfo = getCategoryInfo(ev.category);
        detailsCatBadge.className = `px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${catInfo.colorMeta.badgeBg} ${catInfo.colorMeta.text} border ${catInfo.colorMeta.borderFull}`;
      }
      const detailsAnchorBadge = document.getElementById('view-details-anchor-badge');
      if (detailsAnchorBadge) {
        if (ev.isFixedAnchor) {
          detailsAnchorBadge.textContent = '🔒 Fixed Anchor';
          detailsAnchorBadge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-pastel-sky/20 text-pastel-sky border border-pastel-sky/30';
        } else {
          detailsAnchorBadge.textContent = '⏳ Flexible Task';
          detailsAnchorBadge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-pastel-coral/20 text-pastel-coral border border-pastel-coral/30';
        }
      }
      if (typeof setEditEventAnchorType === 'function') {
        setEditEventAnchorType(Boolean(ev.isFixedAnchor));
      }

      if (detailsLocRow) {
        if (ev.location && ev.location.trim()) {
          detailsLocRow.classList.remove('hidden');
          if (detailsMapsLink) detailsMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.location)}`;
          if (detailsLocText) detailsLocText.textContent = ev.location;
        } else {
          detailsLocRow.classList.add('hidden');
        }
      }

      if (detailsGoodRow) {
        if (ev.goodEnough && ev.goodEnough.trim()) {
          detailsGoodRow.classList.remove('hidden');
          if (detailsGoodText) detailsGoodText.textContent = ev.goodEnough;
        } else {
          detailsGoodRow.classList.add('hidden');
        }
      }

      if (detailsNotesRow) {
        if (ev.description && ev.description.trim()) {
          detailsNotesRow.classList.remove('hidden');
          if (detailsNotesText) detailsNotesText.textContent = ev.description;
        } else {
          detailsNotesRow.classList.add('hidden');
        }
      }

      // Populate Edit Event Inputs
      const editTitle = document.getElementById('edit-event-title');
      const editStart = document.getElementById('edit-event-start');
      const editEnd = document.getElementById('edit-event-end');
      const editDur = document.getElementById('edit-event-duration');
      const editCat = document.getElementById('edit-event-category');
      const editLoc = document.getElementById('edit-event-location');
      const editGood = document.getElementById('edit-event-goodenough');
      const editNotes = document.getElementById('edit-event-notes');

      if (editTitle) editTitle.value = ev.title || '';
      if (editStart) editStart.value = ev.startTime || '09:00';
      if (editDur) editDur.value = ev.duration || 60;
      if (editEnd) editEnd.value = getEndTimeFromStartAndDuration(editStart ? editStart.value : '09:00', editDur ? editDur.value : 60);
      if (editCat) editCat.value = ev.category || 'focus';
      if (editLoc) editLoc.value = ev.location || '';
      if (editGood) editGood.value = ev.goodEnough || '';
      if (editNotes) editNotes.value = ev.description || '';
      const editActual = document.getElementById('edit-event-actual-duration');
      if (editActual) editActual.value = (ev.actualDuration !== undefined) ? ev.actualDuration : (ev.duration || 60);
      const editActualStart = document.getElementById('edit-event-actual-start');
      if (editActualStart) editActualStart.value = ev.actualStartTime || ev.startTime || '09:00';
      const editActualEnd = document.getElementById('edit-event-actual-end');
      if (editActualEnd) {
        const s = editActualStart ? editActualStart.value : '09:00';
        const d = editActual ? (parseInt(editActual.value, 10) || 60) : 60;
        editActualEnd.value = ev.actualEndTime || getEndTimeFromStartAndDuration(s, d);
      }
      if (typeof updateEventToolsModalSkippedUI === 'function') updateEventToolsModalSkippedUI(ev);
      setEditEventEntryType(ev.entryType || 'both');

      renderModalSubtasks();
      // Open in Read-Only Details Mode by default! User must click Edit Event to change details.
      switchToolTab('details');
      document.getElementById('event-tools-modal').classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closeToolsModal() {
      document.getElementById('event-tools-modal').classList.add('hidden');
    }

    function switchToolTab(tab) {
      state.activeToolTab = tab;
      ['details', 'edit', 'magic', 'estimator', 'chef'].forEach(t => {
        const view = document.getElementById(`toolview-${t}`);
        const btn = document.getElementById(`tooltab-${t}`);
        if (view) view.classList.toggle('hidden', t !== tab);
        if (btn) {
          if (t === tab) {
            const col = (t === 'details' || t === 'edit') ? 'bg-pastel-sky' : (t === 'magic' ? 'bg-pastel-mint' : (t === 'estimator' ? 'bg-pastel-sky' : 'bg-pastel-coral'));
            btn.className = `py-2 px-2 rounded-xl text-xs font-bold ${col} text-dark-base flex items-center justify-center gap-1 transition shadow-sm`;
          } else {
            btn.className = "py-2 px-2 rounded-xl text-xs font-semibold bg-dark-elevated text-slate-300 hover:text-white flex items-center justify-center gap-1 transition";
          }
        }
      });
      if (window.lucide) lucide.createIcons();
    }

    function saveEventDetailsFromModal() {
      const ev = state.activeEventModal;
      if (!ev) return;

      const editTitle = document.getElementById('edit-event-title');
      const editStart = document.getElementById('edit-event-start');
      const editEnd = document.getElementById('edit-event-end');
      const editDur = document.getElementById('edit-event-duration');
      const editCat = document.getElementById('edit-event-category');
      const editLoc = document.getElementById('edit-event-location');
      const editGood = document.getElementById('edit-event-goodenough');
      const editNotes = document.getElementById('edit-event-notes');

      const newTitle = editTitle ? editTitle.value.trim() : ev.title;
      if (!newTitle) {
        alertBox("Please enter an event title.", "Title Required");
        return;
      }

      calendarHistory.recordState(); // Undoable with ⌘Z!

      ev.title = newTitle;
      if (editStart && editStart.value) ev.startTime = editStart.value;
      if (editDur) ev.duration = Math.max(5, parseInt(editDur.value, 10) || 30);
      if (editCat) ev.category = editCat.value;
      if (editLoc) ev.location = editLoc.value.trim();
      if (editGood) ev.goodEnough = editGood.value.trim();
      if (editNotes) ev.description = editNotes.value.trim();
      ev.entryType = state.editEventEntryType || 'both';
      ev.isFixedAnchor = Boolean(state.editEventIsFixedAnchor);
      const editActual = document.getElementById('edit-event-actual-duration');
      if (editActual && editActual.value) {
        const parsedAct = parseInt(editActual.value, 10);
        if (!isNaN(parsedAct) && parsedAct > 0) ev.actualDuration = parsedAct;
      }
      const editActualStart = document.getElementById('edit-event-actual-start');
      if (editActualStart && editActualStart.value) {
        ev.actualStartTime = editActualStart.value;
      }
      const editActualEnd = document.getElementById('edit-event-actual-end');
      if (editActualEnd && editActualEnd.value) {
        ev.actualEndTime = editActualEnd.value;
      }

      ev.lastLocalEdit = Date.now();
      saveAppState();
      renderTimeline();
      pushEventChangeToGoogle(ev, 'update');
      if (typeof ffUploadNow === 'function') ffUploadNow(true);
      closeToolsModal();
      playChime('bell');
      alertBox(`Updated "${ev.title}"! (⌘Z to undo)`, "Event Saved");
    }

    function renderModalSubtasks() {
      const ev = state.activeEventModal;
      const list = document.getElementById('modal-subtasks-list');
      list.innerHTML = '';

      let totalMins = 0;
      (ev.subtasks || []).forEach((st, idx) => {
        totalMins += (st.minutes || 0);
        const row = document.createElement('div');
        row.className = "p-2 rounded-xl bg-dark-base border border-dark-border flex items-center justify-between text-xs";
        row.innerHTML = `
          <div class="flex items-center gap-2 flex-1 truncate pr-2">
            <input type="checkbox" ${st.done ? 'checked' : ''} onchange="toggleSubtaskDone(${idx})" class="rounded text-pastel-mint focus:ring-0 bg-dark-elevated">
            <span class="${st.done ? 'line-through text-slate-500' : 'text-slate-200'} truncate">${st.text}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="text-[10px] text-pastel-mint font-mono">${st.minutes}m</span>
            <button onclick="removeModalSubtask(${idx})" class="text-slate-500 hover:text-rose-400">
              <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        `;
        list.appendChild(row);
      });
      document.getElementById('subtask-total-duration').textContent = `Total: ${totalMins} mins (Block: ${ev.duration}m)`;
      lucide.createIcons();
    }

    function toggleSubtaskDone(idx) {
      if (!state.activeEventModal) return;
      state.activeEventModal.subtasks[idx].done = !state.activeEventModal.subtasks[idx].done;
      renderModalSubtasks();
      renderTimeline();
      playChime('bell');
    }

    function removeModalSubtask(idx) {
      if (!state.activeEventModal) return;
      state.activeEventModal.subtasks.splice(idx, 1);
      renderModalSubtasks();
      renderTimeline();
    }

    function addManualSubtask() {
      if (!state.activeEventModal) return;
      const text = prompt("Enter micro-step description:");
      if (!text) return;
      const minutes = parseInt(prompt("Estimated minutes:", "10"), 10) || 10;
      state.activeEventModal.subtasks.push({ text, minutes, done: false });
      renderModalSubtasks();
      renderTimeline();
    }

    function generateMagicSubtasksWithAI() {
      const ev = state.activeEventModal;
      if (!ev) return;
      const firstStep = document.getElementById('user-first-step-input').value.trim();
      const goodEnough = document.getElementById('user-good-enough-input').value.trim();
      ev.goodEnough = goodEnough || ev.goodEnough;

      ev.subtasks = [
        { text: firstStep || 'Initiation: setup workspace & set 1 timer', minutes: 5, done: false },
        { text: 'Core action: focus solely on essential task', minutes: Math.max(10, ev.duration - 15), done: false },
        { text: 'Wrap-up: stop at "good enough" mark & close tabs', minutes: 10, done: false }
      ];

      renderModalSubtasks();
      renderTimeline();
      playChime('bell');
      alertBox("Unpacked 3 micro-steps tailored to your cognitive threshold.", "Magic ToDo");
    }

    function calibrateTaskEstimate() {
      const gut = parseInt(document.getElementById('estimator-gut-input').value, 10);
      if (!gut) return;

      const realisticLow = Math.round(gut * 1.3);
      const realisticHigh = Math.round(gut * 1.8);

      document.getElementById('est-realistic-window').textContent = `${realisticLow} - ${realisticHigh} mins`;
      document.getElementById('est-coaching-feedback').textContent = 
        `Your gut predicted ${gut} mins. For ADHD brains, transitions and minor friction usually add 30-80% overhead. Budgeting ${realisticLow}m keeps stress low.`;

      document.getElementById('estimator-result-card').classList.remove('hidden');
      playChime('bell');
    }

    function generateReverseChainChoreography() {
      const stepsList = document.getElementById('choreographer-steps-list');
      stepsList.innerHTML = `
        <div class="p-2 rounded bg-dark-base border border-dark-border">
          <span class="text-pastel-coral font-bold">18:25</span> • Turn on kitchen music & mise-en-place prep (chop & measure)
        </div>
        <div class="p-2 rounded bg-dark-base border border-dark-border">
          <span class="text-pastel-coral font-bold">18:38</span> • Start cooking main component (skillet/pot)
        </div>
        <div class="p-2 rounded bg-dark-elevated border border-pastel-mint/40 text-pastel-mint">
          <span class="font-bold">18:45</span> • [SAFE DISH WINDOW] Wash cutting board & prep knives while simmering!
        </div>
        <div class="p-2 rounded bg-dark-base border border-dark-border">
          <span class="text-pastel-coral font-bold">18:55</span> • Plate dinner & rinse hot skillet
        </div>
        <div class="p-2 rounded bg-dark-base border border-pastel-mint/60 text-white font-bold">
          <span class="text-pastel-mint">19:00</span> • Fork-Ready! Sit down and enjoy dinner.
        </div>
      `;
      document.getElementById('choreographer-output-box').classList.remove('hidden');
      playChime('bell');
    }

    function adoptChoreographyToEvent() {
      const ev = state.activeEventModal;
      if (!ev) return;

      ev.subtasks = [
        { text: 'Mise-en-place: slice all veggies & measure sauce (no heat yet)', minutes: 12, done: false },
        { text: 'Turn on heat & start primary cooking', minutes: 10, done: false },
        { text: '[Dish Window] Wash prep knives & bowls while simmering', minutes: 8, done: false },
        { text: 'Plate meal, rinse pan, sit down to eat', minutes: 10, done: false }
      ];

      // Subtasks applied cleanly to the active event without pushing unrequested schedule events

      closeToolsModal();
      renderTimeline();
      playChime('bell');
      alertBox("Adopted choreography and scheduled 20m dish reset block.", "Kitchen Choreographed");
    }

    // 5. Taskmaster Live Focus HUD Runner
    function quickLaunchTaskmaster(eventId) {
      const ev = state.events.find(e => e.id === eventId);
      if (!ev) return;
      launchTaskmasterWithEvent(ev);
    }

    function launchEventIntoTaskmaster() {
      if (!state.activeEventModal) return;
      closeToolsModal();
      launchTaskmasterWithEvent(state.activeEventModal);
    }

    function launchTaskmasterWithEvent(ev) {
      state.taskmaster.activeEvent = ev;
      state.taskmaster.currentStepIdx = 0;
      state.taskmaster.isPaused = false;
      state.taskmaster.totalSecondsElapsed = 0;

      const firstStep = (ev.subtasks && ev.subtasks[0]) ? ev.subtasks[0] : { text: ev.title, minutes: ev.duration };
      state.taskmaster.secondsLeft = (firstStep.minutes || 10) * 60;
      state.taskmaster.initialStepSeconds = state.taskmaster.secondsLeft;

      const emptyState = document.getElementById('taskmaster-empty-state');
      if (emptyState) emptyState.classList.add('hidden');
      const activeHud = document.getElementById('taskmaster-active-hud');
      if (activeHud) activeHud.classList.remove('hidden');

      const titleEl = document.getElementById('tm-event-title');
      if (titleEl) titleEl.textContent = ev.title;
      const tagEl = document.getElementById('tm-event-tag');
      if (tagEl) tagEl.textContent = (ev.category || 'Focus').toUpperCase();
      const goodEnoughEl = document.getElementById('tm-good-enough-label');
      if (goodEnoughEl) goodEnoughEl.textContent = ev.goodEnough || 'Complete core action';

      const standalonePill = document.getElementById('tm-standalone-pill');
      if (standalonePill) {
        standalonePill.classList.toggle('hidden', !ev.isStandalone);
      }

      const activeBadge = document.getElementById('active-task-badge');
      if (activeBadge) activeBadge.classList.remove('hidden');
      const mobileActiveBadge = document.getElementById('mobile-active-task-badge');
      if (mobileActiveBadge) mobileActiveBadge.classList.remove('hidden');
      const liveBanner = document.getElementById('live-floating-banner');
      if (liveBanner) liveBanner.classList.remove('hidden');

      switchTab('taskmaster');
      startTaskmasterTimer();
      updateTaskmasterUI();
      if (typeof playChime === 'function') { try { playChime('bell'); } catch (e) {} }
    }

    function startTaskmasterTimer() {
      clearInterval(state.taskmaster.timerId);
      state.taskmaster.timerId = setInterval(() => {
        if (state.taskmaster.isPaused) return;

        if (state.taskmaster.secondsLeft > 0) {
          state.taskmaster.secondsLeft--;
        } else {
          if (typeof playChime === 'function') { try { playChime('alert'); } catch(e){} }
          advanceTaskmasterStep();
        }

        state.taskmaster.totalSecondsElapsed++;
        updateTaskmasterUI();
      }, 1000);
    }

    function updateTaskmasterUI() {
      const tm = state.taskmaster;
      const ev = tm.activeEvent;
      if (!ev) return;

      const currentStep = (ev.subtasks && ev.subtasks[tm.currentStepIdx]) ? ev.subtasks[tm.currentStepIdx] : { text: ev.title, minutes: 10 };
      const curStepText = document.getElementById('tm-current-step-text');
      if (curStepText) curStepText.textContent = currentStep.text;
      
      const stepCounter = document.getElementById('tm-step-counter');
      if (stepCounter) {
        if (ev.subtasks && ev.subtasks.length > 1) {
          stepCounter.textContent = `Phase ${tm.currentStepIdx + 1} of ${ev.subtasks.length}`;
        } else {
          stepCounter.textContent = `Focus Block • ${ev.duration || 25} mins`;
        }
      }

      const mins = Math.floor(tm.secondsLeft / 60);
      const secs = tm.secondsLeft % 60;
      const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const timeDisplay = document.getElementById('tm-time-display');
      if (timeDisplay) timeDisplay.textContent = timeStr;
      
      const floatTime = document.getElementById('floating-step-time');
      if (floatTime) floatTime.textContent = timeStr;
      
      const floatTitle = document.getElementById('floating-step-title');
      if (floatTitle) floatTitle.textContent = currentStep.text;

      const elMins = Math.floor(tm.totalSecondsElapsed / 60);
      const elSecs = tm.totalSecondsElapsed % 60;
      const totalElapsed = document.getElementById('tm-total-elapsed');
      if (totalElapsed) totalElapsed.textContent = `Elapsed: ${String(elMins).padStart(2, '0')}:${String(elSecs).padStart(2, '0')}`;

      // SVG Circle offset
      const progress = tm.initialStepSeconds > 0 ? (tm.secondsLeft / tm.initialStepSeconds) : 0;
      const dashOffset = 276.46 * (1 - progress);
      const svgEl = document.getElementById('tm-svg-progress');
      if (svgEl) svgEl.style.strokeDashoffset = dashOffset;
    }

    function togglePauseTaskmaster() {
      state.taskmaster.isPaused = !state.taskmaster.isPaused;
      const label = document.getElementById('tm-pause-label');
      const icon = document.getElementById('tm-pause-icon');
      if (state.taskmaster.isPaused) {
        if (label) label.textContent = "Resume";
        if (icon) icon.setAttribute('data-lucide', 'play');
      } else {
        if (label) label.textContent = "Pause";
        if (icon) icon.setAttribute('data-lucide', 'pause');
      }
      if (window.lucide) lucide.createIcons();
    }

    function addGraceTime(mins = 2) {
      state.taskmaster.secondsLeft += (mins * 60);
      state.taskmaster.initialStepSeconds += (mins * 60);
      updateTaskmasterUI();
      if (typeof playChime === 'function') { try { playChime('bell'); } catch (e) {} }
      alertBox(`+${mins} minutes grace added to current step.`, "Pacing Adjusted");
    }

    function advanceTaskmasterStep() {
      const tm = state.taskmaster;
      const ev = tm.activeEvent;
      if (!ev) return;

      if (ev.subtasks && ev.subtasks[tm.currentStepIdx]) {
        ev.subtasks[tm.currentStepIdx].done = true;
      }

      if (ev.subtasks && tm.currentStepIdx + 1 < ev.subtasks.length) {
        tm.currentStepIdx++;
        const nextStep = ev.subtasks[tm.currentStepIdx];
        tm.secondsLeft = (nextStep.minutes || 10) * 60;
        tm.initialStepSeconds = tm.secondsLeft;
        if (typeof playChime === 'function') { try { playChime('bell'); } catch (e) {} }
        updateTaskmasterUI();
        renderTimeline();
      } else {
        stopTaskmasterSession();
        if (ev.isStandalone) {
          alertBox(`🎉 Standalone focus session "${ev.title}" completed (${ev.duration}m)! Tremendous focus.`, "Session Complete");
        } else {
          alertBox(`Completed all steps for "${ev.title}"! Fantastic job.`, "Block Complete");
        }
        if (typeof playChime === 'function') { try { playChime('bell'); } catch (e) {} }
      }
    }

    function stopTaskmasterSession() {
      clearInterval(state.taskmaster.timerId);
      state.taskmaster.activeEvent = null;
      const emptyState = document.getElementById('taskmaster-empty-state');
      if (emptyState) emptyState.classList.remove('hidden');
      const activeHud = document.getElementById('taskmaster-active-hud');
      if (activeHud) activeHud.classList.add('hidden');
      const activeBadge = document.getElementById('active-task-badge');
      if (activeBadge) activeBadge.classList.add('hidden');
      const mobileActiveBadge = document.getElementById('mobile-active-task-badge');
      if (mobileActiveBadge) mobileActiveBadge.classList.add('hidden');
      const liveBanner = document.getElementById('live-floating-banner');
      if (liveBanner) liveBanner.classList.add('hidden');
      renderTimeline();
      renderTaskmasterCalendarEvents();
      if (window.lucide) lucide.createIcons();
    }

    // Standalone Focus Session Engine & Handlers
    let selectedStandaloneDuration = 25;

    function selectStandaloneDuration(mins) {
      selectedStandaloneDuration = mins;
      const customInput = document.getElementById('standalone-input-custom-mins');
      if (customInput) customInput.value = mins;

      document.querySelectorAll('.dur-preset-btn').forEach(btn => {
        const bMins = parseInt(btn.getAttribute('data-mins'), 10);
        if (bMins === mins) {
          btn.className = "dur-preset-btn px-3 py-1.5 rounded-lg bg-pastel-mint text-dark-base text-xs font-bold font-mono transition";
        } else {
          btn.className = "dur-preset-btn px-3 py-1.5 rounded-lg bg-dark-elevated hover:bg-dark-border text-slate-300 text-xs font-semibold font-mono transition";
        }
      });
    }

    function onCustomDurationInput(val) {
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && parsed > 0) {
        selectedStandaloneDuration = parsed;
        document.querySelectorAll('.dur-preset-btn').forEach(btn => {
          const bMins = parseInt(btn.getAttribute('data-mins'), 10);
          if (bMins === parsed) {
            btn.className = "dur-preset-btn px-3 py-1.5 rounded-lg bg-pastel-mint text-dark-base text-xs font-bold font-mono transition";
          } else {
            btn.className = "dur-preset-btn px-3 py-1.5 rounded-lg bg-dark-elevated hover:bg-dark-border text-slate-300 text-xs font-semibold font-mono transition";
          }
        });
      }
    }

    function launchCustomStandaloneFocus() {
      const titleInput = document.getElementById('standalone-input-title');
      const boundaryInput = document.getElementById('standalone-input-boundary');
      const splitCheckbox = document.getElementById('standalone-checkbox-split');

      const title = (titleInput && titleInput.value.trim()) ? titleInput.value.trim() : 'Free Focus Session';
      const boundary = (boundaryInput && boundaryInput.value.trim()) ? boundaryInput.value.trim() : 'Stop at the bell; celebrate focused progress.';
      const split = splitCheckbox ? splitCheckbox.checked : false;

      startStandaloneFocusSession({
        title: title,
        duration: selectedStandaloneDuration || 25,
        goodEnough: boundary,
        category: 'Focus Block',
        splitSteps: split
      });
    }

    function startStandaloneFocusSession(options = {}) {
      const duration = parseInt(options.duration, 10) || 25;
      const title = (options.title && options.title.trim()) ? options.title.trim() : 'Free Focus Session';
      const category = options.category || 'Deep Focus';
      const goodEnough = options.goodEnough || 'Honor the timer and declare victory when it rings.';

      let steps = options.steps;
      if (!steps || steps.length === 0) {
        if (options.splitSteps && duration >= 12) {
          const prepMins = Math.max(2, Math.round(duration * 0.15));
          const wrapMins = Math.max(2, Math.round(duration * 0.15));
          const coreMins = duration - prepMins - wrapMins;
          steps = [
            { text: `Phase 1: Setup & Clear Space (${prepMins}m)`, minutes: prepMins, done: false },
            { text: `Phase 2: Deep Core Focus on "${title}" (${coreMins}m)`, minutes: coreMins, done: false },
            { text: `Phase 3: Clean Wrap-Up & Victory Stop (${wrapMins}m)`, minutes: wrapMins, done: false }
          ];
        } else {
          steps = [
            { text: `${title} (${duration}m)`, minutes: duration, done: false }
          ];
        }
      }

      const standaloneEv = {
        id: 'standalone-' + Date.now(),
        title: title,
        category: category,
        duration: duration,
        goodEnough: goodEnough,
        subtasks: steps,
        isStandalone: true,
        startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      closeStandaloneFocusModal();
      launchTaskmasterWithEvent(standaloneEv);
    }

    function openStandaloneFocusModal() {
      const modal = document.getElementById('standalone-focus-modal');
      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function closeStandaloneFocusModal() {
      const modal = document.getElementById('standalone-focus-modal');
      if (modal) modal.classList.add('hidden');
    }

    function launchModalQuickFocus() {
      const titleEl = document.getElementById('modal-quickfocus-title');
      const durEl = document.getElementById('modal-quickfocus-duration');
      const boundaryEl = document.getElementById('modal-quickfocus-boundary');

      const title = (titleEl && titleEl.value.trim()) ? titleEl.value.trim() : 'Free Focus Session';
      const dur = durEl ? (parseInt(durEl.value, 10) || 25) : 25;
      const boundary = (boundaryEl && boundaryEl.value.trim()) ? boundaryEl.value.trim() : 'Stop when timer rings.';

      startStandaloneFocusSession({
        title: title,
        duration: dur,
        goodEnough: boundary,
        category: 'Quick Focus'
      });
    }

    function renderTaskmasterCalendarEvents() {
      const container = document.getElementById('standalone-calendar-events-list');
      if (!container) return;

      const events = (state.events && state.events.length > 0) ? state.events : [];
      if (events.length === 0) {
        container.innerHTML = `
          <div class="text-center py-4 text-xs text-slate-500">
            No scheduled events on today's timeline. Use the presets above to start an independent session!
          </div>
        `;
        return;
      }

      container.innerHTML = events.slice(0, 4).map(ev => `
        <div class="p-3 rounded-xl bg-dark-base border border-dark-border flex items-center justify-between gap-3 hover:border-pastel-sky/40 transition">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-dark-elevated text-pastel-sky border border-dark-border">${(ev.category || 'Event').toUpperCase()}</span>
              <span class="text-xs font-mono text-slate-400">${ev.duration || 30} mins</span>
            </div>
            <h4 class="font-bold text-white text-xs mt-1 truncate">${ev.title}</h4>
          </div>
          <button type="button" onclick="quickLaunchTaskmaster('${ev.id}')" class="px-3 py-1.5 rounded-lg bg-pastel-sky/15 hover:bg-pastel-sky/25 border border-pastel-sky/30 text-pastel-sky font-bold text-xs flex items-center gap-1.5 shrink-0 transition active:scale-95">
            <i data-lucide="play" class="w-3.5 h-3.5 fill-pastel-sky"></i>
            <span>Run in HUD</span>
          </button>
        </div>
      `).join('');

      if (window.lucide) lucide.createIcons();
    }

    // 6. Anti-Distraction Metronome
    function togglePacingMetronome() {
      const btn = document.getElementById('pacing-toggle-btn');
      const label = document.getElementById('pacing-label');

      if (state.pacingIntervalId) {
        clearInterval(state.pacingIntervalId);
        state.pacingIntervalId = null;
        if (btn) btn.className = "header-ctrl-btn px-2 rounded-xl bg-dark-elevated border border-dark-border text-pastel-butter hover:text-yellow-300 text-xs active:scale-95 transition flex items-center justify-center shrink-0";
        if (label) label.textContent = "Pacing: Off";
        alertBox("5-minute pacing metronome disabled.", "Pacing");
      } else {
        state.pacingIntervalId = setInterval(() => {
          playChime('alert');
          alertBox("Gentle check-in: Are you still on your primary step, or did you drift into a detour?", "5-Min Pacing Check");
        }, 5 * 60 * 1000);
        if (btn) btn.className = "header-ctrl-btn px-2 rounded-xl bg-pastel-butter/25 border-2 border-pastel-butter text-pastel-butter font-bold text-xs active:scale-95 transition flex items-center justify-center shrink-0 shadow-sm";
        if (label) label.textContent = "Pacing: 5m";
        playChime('bell');
        alertBox("Pacing chime will softly ring every 5 minutes to anchor your focus.", "Pacing Active");
      }
    }

    // Tab Navigation with Recipe Book support
    function switchTab(tabId) {
      state.activeTab = tabId;
      ['timeline', 'matrix', 'taskmaster', 'recipes', 'kitchen', 'nutrition', 'health'].forEach(t => {
        const view = document.getElementById(`view-${t}`);
        const nav = document.getElementById(`nav-${t}`);
        const mobileNav = document.getElementById(`mobile-nav-${t}`);
        if (view) view.classList.toggle('hidden', t !== tabId);
        
        // Desktop nav update
        if (nav) {
          if (t === tabId) {
            nav.className = "touch-nav-item flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all bg-pastel-mint text-dark-base shadow-sm";
          } else {
            nav.className = "touch-nav-item flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white transition-all";
          }
        }

        // Mobile bottom tab bar update
        if (mobileNav) {
          if (t === tabId) {
            mobileNav.className = "flex flex-col items-center justify-center p-1.5 rounded-xl text-pastel-mint font-bold text-[10px] gap-0.5 flex-1 touch-nav-item bg-dark-base";
          } else {
            mobileNav.className = "flex flex-col items-center justify-center p-1.5 rounded-xl text-slate-400 font-medium text-[10px] gap-0.5 flex-1 touch-nav-item";
          }
        }
      });
      const secWrapper = document.getElementById('secondary-tabs-scroll');
      if (secWrapper) {
        if (tabId === 'timeline') {
          secWrapper.classList.add('hidden');
        } else {
          secWrapper.classList.remove('hidden');
          secWrapper.scrollTop = 0;
        }
      }
      if (tabId === 'timeline') renderTimeline();
      if (tabId === 'matrix') renderMatrix();
      if (tabId === 'taskmaster') renderTaskmasterCalendarEvents();
      if (tabId === 'recipes') {
        if (typeof switchRecipeSectionView === 'function') {
          switchRecipeSectionView('cookbooks');
        } else if (typeof renderCookbooks === 'function') {
          renderCookbooks();
        }
        renderRecipes();
      }
      if (tabId === 'kitchen') renderKitchen();
      if (tabId === 'nutrition') renderNutrition();
      if (tabId === 'health') renderHealthTabUI();
      const scrollEl = document.getElementById('main-content-scroll');
      if (scrollEl) scrollEl.scrollTop = 0;
      lucide.createIcons();
    }

    // Recipe Book System
    function logQuickWater(val) {
      const unit = (state.userProfile && state.userProfile.waterUnit) || 'fl_oz';
      let addedMl = 0;
      let displayMsg = '';
      if (unit === 'fl_oz') {
        const flOz = (typeof val === 'number' && val > 2) ? val : (val === 1 ? 8 : 16);
        addedMl = Math.round(flOz * 29.5735);
        displayMsg = `+${flOz} fl oz`;
      } else {
        const ml = (typeof val === 'number' && val > 10) ? val : (val === 1 ? 250 : 500);
        addedMl = ml;
        displayMsg = `+${ml} ml`;
      }
      state.waterLoggedMl = (state.waterLoggedMl || 0) + addedMl;
      saveAppState();
      playChime('bell');
      renderNutrition();
      alertBox(`${displayMsg} water logged. Stay hydrated!`, "Hydration Logged");
    }

    // Modal: Detailed Food Viewer (Tapped logged food)
    function inspectLoggedFood(foodId) {
      const food = state.nutritionLog.find(n => n.id === foodId);
      if (!food) return;
      openFoodNutrientDetailView(food);
    }

    function openNutrientBreakdownForSearchResult(matchIdx) {
      const list = state._activeSearchResults || [];
      const m = list[matchIdx];
      if (!m) return;
      openFoodNutrientDetailView(m);
    }

    function openFoodNutrientDetailView(food) {
      if (!food) return;
      state.selectedFoodForDetail = food;

      // Cross-reference unified food & recipe database if serving or micros are missing
      const cleanName = (food.name || '').replace(/\s*\(1 serving\)/i, '').trim();
      const unifiedRef = (typeof getUnifiedFoodOrMeal === 'function')
        ? getUnifiedFoodOrMeal(cleanName)[0]
        : null;

      const servingDesc = food.serving || food.nutrition?.serving || unifiedRef?.serving || '1 serving';
      const servingGrams = food.servingGrams || food.nutrition?.servingGrams || unifiedRef?.servingGrams || 100;
      const verifiedMap = food.verifiedNutrients || food.nutrition?.verifiedNutrients || (food.isVerified ? { kcal: true, protein: true, carbs: true, fat: true, fiber: true, sodium: true } : {});
      const isOverallVerified = Boolean(food.isVerified || Object.keys(verifiedMap).length > 0);

      document.getElementById('detail-food-name').textContent = food.name || 'Food Details';
      document.getElementById('detail-food-kcal').textContent = `${food.kcal || 0} kcal`;
      const srvEl = document.getElementById('detail-food-serving');
      if (srvEl) {
        srvEl.textContent = `1 serving = ${servingDesc} (${servingGrams} g)`;
      }

      const badge = document.getElementById('detail-food-badge');
      if (badge) {
        badge.innerHTML = isOverallVerified
          ? `${typeof renderVerifiedShieldIcon === 'function' ? renderVerifiedShieldIcon() : '✓'} Verified Label`
          : `${typeof renderEstimatedTildeIcon === 'function' ? renderEstimatedTildeIcon() : '~'} Estimated`;
        badge.className = isOverallVerified
          ? "px-2 py-0.5 rounded text-[10px] font-bold bg-pastel-mint/20 text-pastel-mint border border-pastel-mint/30 inline-flex items-center gap-0.5"
          : "px-2 py-0.5 rounded text-[10px] font-bold bg-pastel-butter/20 text-pastel-butter border border-pastel-butter/30 inline-flex items-center gap-0.5";
      }

      const badgeFor = (key) => {
        const v = Boolean(verifiedMap[key]);
        return (typeof renderNutrientVerificationBadge === 'function')
          ? renderNutrientVerificationBadge(v)
          : (v ? '<span class="text-emerald-400 font-bold mr-0.5">✓</span>' : '<span class="text-amber-300 font-bold mr-0.5">~</span>');
      };

      const protEl = document.getElementById('detail-macro-protein');
      const carbEl = document.getElementById('detail-macro-carbs');
      const fatEl = document.getElementById('detail-macro-fats');
      const fibEl = document.getElementById('detail-macro-fiber');
      if (protEl) protEl.innerHTML = `${badgeFor('protein')}${food.protein || 0}g`;
      if (carbEl) carbEl.innerHTML = `${badgeFor('carbs')}${food.carbs || 0}g`;
      if (fatEl) fatEl.innerHTML = `${badgeFor('fat')}${food.fat || 0}g`;
      if (fibEl) fibEl.innerHTML = `${badgeFor('fiber')}${food.fiber || 0}g`;

      const profile = state.userProfile || {};
      const macroDefs = [
        { key: 'kcal', name: 'Energy (Calories)', unit: 'kcal', dv: profile.dailyCaloriesTarget || 2130, val: food.kcal },
        { key: 'protein', name: 'Protein', unit: 'g', dv: profile.dailyProteinTarget || 135, val: food.protein },
        { key: 'carbs', name: 'Total Carbohydrates', unit: 'g', dv: profile.dailyCarbsTarget || 240, val: food.carbs },
        { key: 'fat', name: 'Total Fat', unit: 'g', dv: profile.dailyFatTarget || 71, val: food.fat },
        { key: 'fiber', name: 'Dietary Fiber', unit: 'g', dv: profile.dailyFiberTarget || 30, val: food.fiber },
        { key: 'water', name: 'Water / Moisture', unit: 'ml', dv: profile.dailyWaterTargetMl || 2700, val: food.water ?? food.nutrition?.water ?? unifiedRef?.water },
        { key: 'sugar', name: 'Total Sugars', unit: 'g', dv: 50, isUpperLimit: true, val: food.sugar ?? food.nutrition?.sugar ?? unifiedRef?.sugar },
        { key: 'satFat', name: 'Saturated Fat', unit: 'g', dv: 20, isUpperLimit: true, val: food.satFat ?? food.saturated ?? food.nutrition?.satFat ?? unifiedRef?.satFat },
        { key: 'sodium', name: 'Sodium', unit: 'mg', dv: profile.dailySodiumTarget || 2300, isUpperLimit: true, val: food.sodium }
      ];

      const micros = food.micros || food.nutrition?.micros || unifiedRef?.micros || {};
      const standards = window.DAILY_NUTRITION_STANDARDS || {};

      const macroRowsHtml = macroDefs.map(m => renderMicroBarRow(m.key, m, m.val, Boolean(verifiedMap[m.key]))).join('');
      const vitRowsHtml = Object.keys(standards)
        .filter(k => standards[k].type === 'vitamin')
        .map(k => renderMicroBarRow(k, standards[k], micros[k] ?? food[k], Boolean(verifiedMap[k])))
        .join('');
      const minRowsHtml = Object.keys(standards)
        .filter(k => standards[k].type === 'mineral')
        .map(k => renderMicroBarRow(k, standards[k], micros[k] ?? food[k], Boolean(verifiedMap[k])))
        .join('');

      const usdaSource = food.usdaSupplementSource || food.nutrition?.usdaSupplementSource || '';
      const usdaBannerHtml = usdaSource ? `
        <div class="p-2 rounded-xl bg-pastel-sky/10 border border-pastel-sky/30 text-[11px] text-pastel-sky flex items-center gap-1.5">
          <i data-lucide="info" class="w-3.5 h-3.5 shrink-0"></i>
          <span>Nutrient information supplemented by USDA "${usdaSource}"</span>
        </div>
      ` : '';

      const specs = document.getElementById('detail-nutrient-specs');
      if (specs) {
        specs.innerHTML = `
          ${usdaBannerHtml}
          <div class="bg-dark-base p-3 rounded-xl border border-dark-border space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-pastel-lavender font-bold text-[11px] uppercase tracking-wider">Macronutrients &amp; Daily Goal Contribution</span>
              <span class="text-[10px] text-slate-400 font-mono">1 serving = ${servingDesc} (${servingGrams} g)</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${macroRowsHtml}
            </div>
          </div>

          <div class="bg-dark-base p-3 rounded-xl border border-dark-border space-y-1.5">
            <span class="text-pastel-sky font-bold block text-[11px] uppercase tracking-wider">Essential Vitamins (13 + Choline)</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
              ${vitRowsHtml}
            </div>
          </div>

          <div class="bg-dark-base p-3 rounded-xl border border-dark-border space-y-1.5">
            <span class="text-pastel-mint font-bold block text-[11px] uppercase tracking-wider">Essential Minerals (14)</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
              ${minRowsHtml}
            </div>
          </div>
        `;
      }

      const modal = document.getElementById('food-detail-modal');
      if (modal) modal.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
      playChime('bell');

      if (options && options.focusAmountRemaining && amtRemInput) {
        setTimeout(() => {
          amtRemInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          amtRemInput.focus();
          amtRemInput.select();
        }, 60);
      }
    }

    function openManualNutritionForLoggedFood() {
      const food = state.selectedFoodForDetail;
      if (!food || typeof openManualNutritionModal !== 'function') return;
      closeFoodDetailModal();
      openManualNutritionModal({
        name: food.name,
        serving: food.serving || food.nutrition?.serving || '1 serving',
        servingGrams: food.servingGrams || food.nutrition?.servingGrams || 100,
        kcal: food.kcal,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        fiber: food.fiber,
        sugar: food.sugar,
        satFat: food.satFat,
        sodium: food.sodium,
        water: food.water,
        micros: food.micros || food.nutrition?.micros || {},
        verifiedNutrients: food.verifiedNutrients || food.nutrition?.verifiedNutrients || {},
        usdaSupplementSource: food.usdaSupplementSource || food.nutrition?.usdaSupplementSource || '',
        nutrition: food.nutrition || {},
        isVerified: food.isVerified,
        isFoodLogEdit: true,
        foodLogId: food.id
      });
    }

    function closeFoodDetailModal() {
      document.getElementById('food-detail-modal').classList.add('hidden');
    }

    function deleteFoodLogItem() {
      if (!state.selectedFoodForDetail) return;
      state.nutritionLog = state.nutritionLog.filter(n => n.id !== state.selectedFoodForDetail.id);
      closeFoodDetailModal();
      renderNutrition();
      playChime('bell');
    }

    // ==============================================
// WALMART & GROCERY RECEIPT IMPORT SUITE
// [Walmart & Grocery Receipt Import moved to js/shopping.js]

// ==============================================
// SMART PANTRY RENDERING & INGREDIENT CONTROLLERS
// ==============================================
    // 3. Smart Pantry Rendering with Nutritional Summaries & Freshness Dates (Dual-Lens: Zones & Food Types)
    function getItemZone(item) {
      const s = (item.storage || '').toLowerCase();
      const name = (item.name || '').toLowerCase();
      const cat = (item.category || '').toLowerCase();

      if (s === 'fridge-crisper' || s === 'crisper') return 'fridge-crisper';
      if (s === 'fridge-main') return 'fridge-main';
      if (s === 'fridge-door' || s === 'door') return 'fridge-door';
      if (s === 'cupboard') return 'cupboard';
      if (s === 'frozen' || s === 'freezer') return 'freezer';
      if (s === 'counter') return 'counter';
      if (s === 'spices' || s === 'spice') return 'spices';
      if (s === 'pantry' || s === 'shelf') return 'pantry';

      if (s === 'fridge') {
        const isCrisper = /spinach|kale|lettuce|broccoli|celery|carrot|cucumber|zucchini|cauliflower|asparagus|cabbage|herb|cilantro|parsley|greens|salad|bell pepper|pepper|mushroom|scallion|radish|onion|tomato|avocado|berries|strawberry|produce/i.test(name) || cat === 'produce';
        return isCrisper ? 'fridge-crisper' : 'fridge-main';
      }

      // Default inferences if storage not explicitly set
      if (/cupboard|cereal|cracker|cookie|chip|tea|coffee|mug|bowl|plate/i.test(name) || cat === 'snacks') return 'cupboard';
      if (/banana|avocado|bread|bagel|tortilla|tomato|onion|garlic|potato|sweet potato/i.test(name)) return 'counter';
      if (/frozen|freezer|ice cream/i.test(name)) return 'freezer';
      if (/milk|cheese|egg|yogurt|chicken|beef|turkey|deli|pork|tofu/i.test(name)) return 'fridge-main';
      if (/spinach|lettuce|broccoli|cucumber|greens|carrot/i.test(name) || cat === 'produce') return 'fridge-crisper';
      if (/oil|vinegar|spice|salt|pepper|sauce/i.test(name) || cat === 'condiments') return 'spices';
      return 'pantry';
    }

    function getItemTypes(item) {
      const name = (item.name || '').toLowerCase();
      const cat = (item.category || '').toLowerCase();
      const types = [];

      // Explicit category assignment wins first
      if (cat === 'supplements' || /supplement|vitamin|iron supplement|magnesium|zinc|multivitamin|omega|fish oil|electrolyte|capsule|tablet|probiotic|adderall|ritalin|vyvanse|concerta|strattera|medication|pill/i.test(name)) {
        types.push('supplements');
      }

      // 1. Leftovers & Prepared Meals
      if (cat === 'leftovers' || /leftover|cooked|meal prep|\(1 serving\)|\bserving\b/i.test(name)) {
        types.push('leftovers');
      }

      // 2. Fruits & Berries
      if (cat === 'fruits' || cat === 'fruit' || /apple|banana|berry|berries|strawberry|strawberries|blueberry|blueberries|raspberry|raspberries|blackberry|blackberries|orange|lemon|lime|avocado|grape|grapes|watermelon|melon|peach|pear|mango|pineapple|kiwi|plum|cherry|cherries|fruit|raisin|cranberr/i.test(name)) {
        types.push('fruits');
      }

      // 3. Vegetables & Greens
      if (cat === 'vegetables' || (cat === 'produce' && !types.includes('fruits')) || /spinach|kale|lettuce|broccoli|carrot|onion|garlic|tomato|pepper|cucumber|zucchini|cauliflower|celery|potato|sweet potato|mushroom|asparagus|cabbage|green bean|pea|corn|veggie|vegetable|salad|arugula|scallion|shallot|radish|sprout/i.test(name)) {
        types.push('vegetables');
      }

      // 4. Proteins & Meats
      if (cat === 'protein' || /chicken|breast|thigh|beef|steak|ground beef|turkey|pork|bacon|sausage|ham|egg|eggs|salmon|tuna|shrimp|fish|tilapia|cod|tofu|tempeh|whey|protein/i.test(name)) {
        types.push('protein');
      }

      // 5. Dairy & Alternatives
      if (cat === 'dairy' || /milk|cheese|cheddar|mozzarella|parmesan|swiss|gouda|feta|yogurt|butter|cream|sour cream|heavy cream|oat milk|oatmilk|almond milk|soy milk|cottage cheese/i.test(name)) {
        types.push('dairy');
      }

      // 6. Grains, Breads & Starches
      if (cat === 'grains' || /rice|jasmine|brown rice|bread|toast|loaf|pasta|noodle|spaghetti|penne|macaroni|oat|oatmeal|rolled oats|quinoa|tortilla|bagel|english muffin|cereal|grain|couscous|barley|wrap/i.test(name)) {
        types.push('grains');
      }

      // 7. Baking & Staples (flour, sugar, baking soda, yeast, vanilla, cocoa, chocolate chips)
      if (cat === 'baking' || /flour|sugar|baking powder|baking soda|yeast|vanilla|extract|cocoa powder|chocolate chip|chocolate chips|cornstarch|baking/i.test(name)) {
        types.push('baking');
      }

      // 8. Spices, Oils & Seasonings (olive oil, vinegars, seasonings, lemon juice, sauces)
      if (cat === 'spices' || cat === 'condiments' || /oil|olive oil|canola oil|avocado oil|vinegar|salt|pepper|spice|seasoning|garlic powder|onion powder|cinnamon|oregano|cumin|paprika|chili powder|honey|maple syrup|soy sauce|hot sauce|sriracha|mustard|ketchup|mayo|mayonnaise|dressing|lemon juice|lime juice/i.test(name)) {
        types.push('spices');
      }

      // 9. Snacks, Nuts & Seeds
      if (cat === 'snacks' || /chip|chips|pretzel|popcorn|cracker|crackers|nut\b|nuts|almond|walnut|peanut|cashew|pecan|pistachio|seed|seeds|sunflower seed|chia|flax|pumpkin seed|trail mix|snack|bar\b|granola bar|protein bar|cookie|cookies|chocolate|candy/i.test(name)) {
        types.push('snacks');
      }

      // 10. Beverages & Drinks
      if (cat === 'beverages' || /water|soda|sparkling|seltzer|coffee|tea|juice|kombucha|drink|smoothie/i.test(name)) {
        types.push('beverages');
      }

      // Fallback if none matched
      if (types.length === 0) {
        if (cat === 'produce') types.push('vegetables');
        else if (cat === 'protein') types.push('protein');
        else if (cat === 'grains') types.push('grains');
        else if (cat === 'baking') types.push('baking');
        else if (cat === 'spices') types.push('spices');
        else if (cat === 'snacks') types.push('snacks');
        else if (cat === 'beverages') types.push('beverages');
        else if (cat === 'supplements') types.push('supplements');
        else types.push('vegetables');
      }

      return types;
    }

    function isLiquidPantryItem(item) {
      if (!item) return false;
      const u = (item.unit || '').toLowerCase().trim();
      if (['fl oz', 'fl. oz', 'fluid oz', 'fluid ounce', 'fluid ounces', 'floz', 'ml', 'milliliter', 'milliliters', 'l', 'liter', 'liters', 'gal', 'gallon', 'gallons', 'qt', 'quart', 'quarts', 'pt', 'pint', 'pints'].includes(u)) {
        return true;
      }
      if (['oz', 'ounce', 'ounces', 'g', 'gram', 'grams', 'lb', 'lbs', 'pound', 'pounds'].includes(u)) {
        return false;
      }
      const cat = (item.category || '').toLowerCase();
      if (cat === 'beverages') return true;
      const name = (item.name || '').toLowerCase();
      return /\b(milk|water|juice|oil|vinegar|broth|stock|soup|coffee|tea|soda|seltzer|sparkling|kombucha|cream|half & half|syrup|sauce|dressing|wine|beer|milkshake|smoothie)\b/i.test(name);
    }

    function getMetricEquivalentLabel(amount, unit, item) {
      const amt = (amount != null && !isNaN(parseFloat(amount))) ? parseFloat(amount) : 0;
      const u = (unit || '').toLowerCase().trim();
      if (amt <= 0) return '';
      // Already in g or ml -> no duplicate label needed
      if (u === 'g' || u === 'gram' || u === 'grams' || u === 'ml' || u === 'milliliter' || u === 'milliliters') {
        return '';
      }
      const isLiquid = isLiquidPantryItem(item);
      const metricUnit = isLiquid ? 'ml' : 'g';
      let converted = null;
      if (u === 'oz' || u === 'ounce' || u === 'ounces') converted = amt * 28.3495;
      else if (u === 'lb' || u === 'lbs' || u === 'pound' || u === 'pounds') converted = amt * 453.592;
      else if (u === 'fl oz' || u === 'fl. oz' || u === 'fluid oz' || u === 'fluid ounce' || u === 'fluid ounces' || u === 'floz') converted = amt * 29.5735;
      else if (u === 'l' || u === 'liter' || u === 'liters') converted = amt * 1000;
      else if (u === 'cup' || u === 'cups') converted = amt * 236.588;
      else if (u === 'gal' || u === 'gallon' || u === 'gallons') converted = amt * 3785.41;
      else if (u === 'qt' || u === 'quart' || u === 'quarts') converted = amt * 946.353;
      else if (u === 'pt' || u === 'pint' || u === 'pints') converted = amt * 473.176;
      else if (['item', 'items', 'serving', 'servings', 'pack', 'packs', 'can', 'cans', 'bottle', 'bottles'].includes(u)) {
        const perUnit = parseFloat((item && (item.servingGrams || item.nutrition?.servingGrams)) || 100) || 100;
        converted = amt * perUnit;
      }

      if (converted === null) return '';
      return `${Math.round(converted)} ${metricUnit}`;
    }

    function formatPantryAmountAndUnit(amount, unit) {
      const amt = (amount != null && !isNaN(parseFloat(amount))) ? parseFloat(amount) : 1;
      const u = (unit || 'items').toLowerCase().trim();

      if (u === 'oz' || u === 'ounce' || u === 'ounces') {
        return `${amt} oz`;
      }
      if (u === 'g' || u === 'gram' || u === 'grams') {
        return `${amt} g`;
      }
      if (u === 'fl oz' || u === 'fl. oz' || u === 'fluid oz' || u === 'fluid ounce' || u === 'fluid ounces' || u === 'floz') {
        return `${amt} fl oz`;
      }
      if (u === 'ml' || u === 'milliliter' || u === 'milliliters') {
        return `${amt} ml`;
      }
      if (u === 'l' || u === 'liter' || u === 'liters') {
        return `${amt} L`;
      }
      if (u === 'cup' || u === 'cups') {
        return `${amt} ${amt === 1 ? 'cup' : 'cups'}`;
      }
      if (u === 'gal' || u === 'gallon' || u === 'gallons') {
        return `${amt} gal`;
      }
      if (u === 'pt' || u === 'pint' || u === 'pints') {
        return `${amt} pt`;
      }
      if (u === 'qt' || u === 'quart' || u === 'quarts') {
        return `${amt} qt`;
      }
      if (u === 'serving' || u === 'servings') {
        return `${amt} ${amt === 1 ? 'serving' : 'servings'}`;
      }
      if (u === 'item' || u === 'items' || u === 'each' || u === 'ea' || u === 'count' || u === 'pc' || u === 'pcs' || u === 'piece' || u === 'pieces') {
        return `${amt} ${amt === 1 ? 'item' : 'items'}`;
      }
      if (u === 'lb' || u === 'lbs' || u === 'pound' || u === 'pounds') {
        return `${amt} lb`;
      }
      return `${amt} ${u}`;
    }

    function cyclePantryItemUnit(id) {
      const item = (state.pantry || []).find(p => p.id === id);
      if (!item) return;
      const u = (item.unit || 'items').toLowerCase().trim();
      const currentAmt = parseFloat(item.amount) || 1;

      // Cycle with sensible amount conversions:
      // items (1) -> servings (1) -> oz (3.5) -> g (100) -> fl oz (8) -> ml (240) -> items (1)
      let nextUnit = 'oz';
      let nextAmt = currentAmt;

      if (u === 'item' || u === 'items' || u === 'each' || u === 'ea' || u === 'count' || u.includes('pc')) {
        nextUnit = 'servings';
        nextAmt = currentAmt;
      } else if (u.includes('serv')) {
        nextUnit = 'oz';
        nextAmt = Math.round((item.servingGrams ? item.servingGrams * 0.035274 * currentAmt : currentAmt * 3.5) * 10) / 10;
      } else if (u === 'oz' || u.includes('ounce')) {
        nextUnit = 'g';
        nextAmt = Math.round(currentAmt * 28.3495);
      } else if (u === 'g' || u.includes('gram')) {
        nextUnit = 'fl oz';
        nextAmt = Math.round((currentAmt / 29.5735) * 10) / 10 || 1;
      } else if (u.includes('fl') || u === 'fluid oz') {
        nextUnit = 'ml';
        nextAmt = Math.round(currentAmt * 29.5735);
      } else if (u === 'ml' || u.includes('milli')) {
        nextUnit = 'items';
        nextAmt = 1;
      } else {
        nextUnit = 'items';
        nextAmt = 1;
      }

      item.unit = nextUnit;
      item.amount = Math.max(0.1, nextAmt);
      saveAppState();
      renderPantry();
      playChime('bell');
    }

    function calculateSmartExpiration(foodName, category, storage, format) {
      const name = (foodName || '').toLowerCase();
      const cat = (category || 'produce').toLowerCase();
      const stor = (storage || 'fridge-main').toLowerCase();
      const fmt = (format || 'fresh').toLowerCase();

      // 1. Storage zone overrides
      if (stor === 'freezer' || fmt === 'frozen') {
        return { days: 270, label: '~9 months in freezer' };
      }
      if (fmt === 'canned' || stor === 'pantry' && (cat === 'canned' || name.includes('can ') || name.includes('canned'))) {
        return { days: 730, label: '~2 years canned shelf-life' };
      }
      if (fmt === 'dried' || cat === 'grains' || cat === 'baking' || stor === 'cupboard' && (name.includes('pasta') || name.includes('rice') || name.includes('flour') || name.includes('oats') || name.includes('bean') || name.includes('lentil'))) {
        return { days: 365, label: '~1 year dry storage' };
      }
      if (stor === 'spices' || cat === 'condiments' || cat === 'spices') {
        if (name.includes('sauce') || name.includes('mayo') || name.includes('dressing')) {
          return { days: 90, label: '~3 months opened sauce' };
        }
        return { days: 365, label: '~1 year spice/condiment' };
      }

      // 2. Specific produce intelligence (berries, hardy fruits, greens)
      if (cat === 'produce' || cat === 'fruits') {
        // Berries (strawberries, blueberries, blackberries, raspberries)
        if (name.includes('berr') || name.includes('strawberr') || name.includes('blueberr') || name.includes('raspberr') || name.includes('blackberr') || name.includes('grape')) {
          if (stor.includes('fridge') || stor === 'counter') {
            return { days: 14, label: '1–3 weeks (refrigerated berries)' };
          }
          return { days: 7, label: '~7 days (room temp berries)' };
        }
        // Hardy fruits: apples, citrus (orange, lemon, lime), melons
        if (name.includes('apple') || name.includes('orange') || name.includes('lemon') || name.includes('lime') || name.includes('grapefruit') || name.includes('pear') || name.includes('melon')) {
          if (stor.includes('fridge')) return { days: 28, label: '3–5 weeks (refrigerated fruit)' };
          return { days: 14, label: '1–2 weeks (countertop fruit)' };
        }
        // Root vegetables: carrots, beets, celery, cabbage, radishes
        if (name.includes('carrot') || name.includes('celery') || name.includes('cabbage') || name.includes('beet') || name.includes('radish') || name.includes('turnip')) {
          if (stor.includes('fridge')) return { days: 30, label: '4–5 weeks (crisper drawer)' };
          return { days: 14, label: '1–2 weeks (cool pantry)' };
        }
        // Pantry root veg: potatoes, onions, garlic, squash
        if (name.includes('potato') || name.includes('onion') || name.includes('garlic') || name.includes('squash') || name.includes('sweet potato')) {
          return { days: 45, label: '1–2 months (cool dry pantry)' };
        }
        // Tender greens & herbs: spinach, lettuce, kale, cilantro, parsley
        if (name.includes('spinach') || name.includes('lettuce') || name.includes('salad') || name.includes('kale') || name.includes('arugula') || name.includes('herb') || name.includes('cilantro') || name.includes('parsley')) {
          if (stor.includes('fridge')) return { days: 10, label: '7–12 days (crisper greens)' };
          return { days: 3, label: '2–3 days (greens)' };
        }
        // General fresh produce default
        if (stor.includes('fridge')) return { days: 14, label: '~2 weeks (refrigerated produce)' };
        return { days: 7, label: '~1 week (countertop produce)' };
      }

      // 3. Dairy & Eggs
      if (cat === 'dairy' || name.includes('milk') || name.includes('yogurt') || name.includes('cheese') || name.includes('egg') || name.includes('butter')) {
        if (name.includes('egg')) return { days: 35, label: '4–5 weeks (fresh eggs)' };
        if (name.includes('butter')) return { days: 90, label: '~3 months (butter)' };
        if (name.includes('hard cheese') || name.includes('parmesan') || name.includes('cheddar')) return { days: 60, label: '1–2 months (hard cheese)' };
        if (name.includes('yogurt')) return { days: 21, label: '2–3 weeks (yogurt)' };
        if (name.includes('milk')) return { days: 12, label: '10–14 days (milk)' };
        return { days: 14, label: '2–3 weeks (refrigerated dairy)' };
      }

      // 4. Protein / Meat / Seafood
      if (cat === 'protein' || name.includes('chicken') || name.includes('beef') || name.includes('pork') || name.includes('fish') || name.includes('salmon') || name.includes('steak') || name.includes('tofu')) {
        if (fmt === 'cooked' || name.includes('leftover') || name.includes('cooked')) {
          return { days: 5, label: '4–6 days (cooked protein)' };
        }
        if (stor.includes('fridge')) {
          if (name.includes('fish') || name.includes('salmon') || name.includes('shrimp')) return { days: 3, label: '2–3 days (fresh seafood)' };
          if (name.includes('ground beef') || name.includes('poultry') || name.includes('chicken')) return { days: 4, label: '3–4 days (raw poultry/mince)' };
          return { days: 6, label: '5–7 days (fresh meat)' };
        }
      }

      // 5. Bread & Bakery
      if (name.includes('bread') || name.includes('bagel') || name.includes('tortilla') || name.includes('roll')) {
        if (stor.includes('fridge')) return { days: 14, label: '2–3 weeks (refrigerated bread)' };
        return { days: 7, label: '5–7 days (fresh bakery)' };
      }

      // 6. Cooked leftovers general
      if (fmt === 'cooked' || name.includes('soup') || name.includes('stew') || name.includes('casserole') || name.includes('cooked')) {
        return { days: 5, label: '4–6 days (cooked leftovers)' };
      }

      // General fallback
      if (stor.includes('fridge')) return { days: 14, label: '~2 weeks in fridge' };
      return { days: 30, label: '~1 month in pantry' };
    }

    function getExpirationGlowStyle(expirationDate) {
      if (!expirationDate) return { border: 'border-dark-border', glow: '' };
      const now = new Date();
      const exp = new Date(expirationDate);
      const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));

      // Elegant, tight ambient halo that hugs the pill without bleeding into adjacent cards
      if (diffDays <= 0) {
        return {
          border: 'border-rose-500 !border-2',
          glow: 'box-shadow: 0 0 6px rgba(244, 63, 94, 0.35);'
        };
      } else if (diffDays <= 2) {
        return {
          border: 'border-rose-400 !border-2',
          glow: 'box-shadow: 0 0 6px rgba(251, 113, 133, 0.3);'
        };
      } else if (diffDays <= 5) {
        return {
          border: 'border-amber-400 !border-2',
          glow: 'box-shadow: 0 0 5px rgba(251, 191, 36, 0.28);'
        };
      } else if (diffDays <= 8) {
        return {
          border: 'border-yellow-400 !border-[1.5px]',
          glow: 'box-shadow: 0 0 5px rgba(250, 204, 21, 0.22);'
        };
      } else {
        return {
          border: 'border-emerald-400 !border-[1.5px]',
          glow: 'box-shadow: 0 0 5px rgba(52, 211, 153, 0.2);'
        };
      }
    }

    function getPantryStockStatus(item) {
      if (!item) return 'have';
      if (item.stockStatus === 'have' || item.stockStatus === 'half' || item.stockStatus === 'low' || item.stockStatus === 'out') {
        return item.stockStatus;
      }
      if (item.amount != null && !isNaN(parseFloat(item.amount)) && parseFloat(item.amount) <= 0) {
        return 'out';
      }
      return 'have';
    }

    function cyclePantryStockStatus(id) {
      if (!Array.isArray(state.pantry)) return;
      const item = state.pantry.find(p => p.id === id);
      if (!item) return;
      const current = getPantryStockStatus(item);
      const nextMap = { have: 'half', half: 'low', low: 'out', out: 'have' };
      const next = nextMap[current] || 'have';
      item.stockStatus = next;
      if (next === 'out') {
        item.amount = 0;
        item.useMeFirst = false;
      } else if (item.amount == null || parseFloat(item.amount) <= 0) {
        item.amount = 1;
      }
      saveAppState();
      renderPantry();
    }

    function togglePantryUseMeFirst(id) {
      if (!Array.isArray(state.pantry)) return;
      const item = state.pantry.find(p => p.id === id);
      if (!item) return;
      item.useMeFirst = !item.useMeFirst;
      if (item.useMeFirst && getPantryStockStatus(item) === 'out') {
        item.stockStatus = 'have';
        if (item.amount == null || parseFloat(item.amount) <= 0) item.amount = 1;
      }
      saveAppState();
      renderPantry();
    }

    function renderUseMeFirstStrip() {
      const strip = document.getElementById('pantry-use-me-first-strip');
      const chipsWrap = document.getElementById('pantry-use-me-first-chips');
      if (!strip || !chipsWrap) return;

      const flagged = (state.pantry || []).filter(item => Boolean(item.useMeFirst) && getPantryStockStatus(item) !== 'out');
      if (flagged.length === 0) {
        strip.classList.add('hidden');
        chipsWrap.innerHTML = '';
        return;
      }

      strip.classList.remove('hidden');
      chipsWrap.innerHTML = flagged.map(item => {
        const displayName = item.genericName || item.name || 'Item';
        const noteText = item.useMeFirstNote ? ` (${item.useMeFirstNote})` : '';
        return `
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-pastel-coral/15 border border-pastel-coral/40 text-pastel-coral text-[11px] font-semibold">
            <i data-lucide="flame" class="w-3 h-3 shrink-0"></i>
            <span>${displayName}${noteText}</span>
            <button type="button" onclick="togglePantryUseMeFirst('${item.id}')" class="text-pastel-coral/80 hover:text-white ml-0.5" title="Remove Use Me First flag">
              <i data-lucide="x" class="w-3 h-3"></i>
            </button>
          </span>
        `;
      }).join('');
    }

    function suggestDinnersFromUseMeFirst() {
      const flagged = (state.pantry || []).filter(item => Boolean(item.useMeFirst) && getPantryStockStatus(item) !== 'out');
      const haveStaples = (state.pantry || []).filter(item => !item.useMeFirst && getPantryStockStatus(item) === 'have');
      const priorityNames = flagged.map(i => i.genericName || i.name).filter(Boolean);
      const stapleNames = haveStaples.slice(0, 12).map(i => i.genericName || i.name).filter(Boolean);

      if (typeof openReverseChefFromKitchen === 'function') openReverseChefFromKitchen();
      if (typeof goToReverseChefStep === 'function') goToReverseChefStep(2);
      if (typeof sendSousChefQuickPrompt === 'function') {
        const useFirstPart = priorityNames.length > 0
          ? `Use these "Use Me First" perishables first: ${priorityNames.join(', ')}. `
          : '';
        const staplePart = stapleNames.length > 0
          ? `I also have these staples on hand: ${stapleNames.join(', ')}. `
          : '';
        sendSousChefQuickPrompt(
          `${useFirstPart}${staplePart}Suggest 1 or 2 beginner-friendly dinners for this week with simple steps and only a short list of extra ingredients to buy.`
        );
      }
    }

    function buildPantryItemPillHtml(item, expiryBadge) {
      const stockStatus = getPantryStockStatus(item);
      const isOutOfStock = stockStatus === 'out';
      const isLowStock = stockStatus === 'low' || isOutOfStock;
      const isUseMeFirst = Boolean(item.useMeFirst) && !isOutOfStock;
      let pct = stockStatus === 'have' ? 100 : (stockStatus === 'half' ? 50 : (stockStatus === 'low' ? 25 : 0));

      const lowStockCartAction = isLowStock
        ? `<button type="button" onclick="event.stopPropagation(); addPantryItemToShoppingList('${item.id}')" class="p-1 rounded-lg bg-pastel-sky/15 hover:bg-pastel-sky/30 border border-pastel-sky/35 text-pastel-sky transition shrink-0 flex items-center justify-center" title="Low or out! Tap to add to shopping list">
             <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
           </button>`
        : '';

      // Color code by presence status (Have / Half / Low / Out)
      let barColor = 'bg-pastel-mint';
      let statusLabel = 'Have';
      let statusBtnClass = 'bg-pastel-mint/15 border-pastel-mint/40 text-pastel-mint hover:bg-pastel-mint/25';
      if (stockStatus === 'half') {
        barColor = 'bg-pastel-sky';
        statusLabel = 'Half';
        statusBtnClass = 'bg-pastel-sky/15 border-pastel-sky/40 text-pastel-sky hover:bg-pastel-sky/25';
      } else if (stockStatus === 'low') {
        barColor = 'bg-pastel-butter';
        statusLabel = 'Low';
        statusBtnClass = 'bg-pastel-butter/15 border-pastel-butter/40 text-pastel-butter hover:bg-pastel-butter/25';
      } else if (stockStatus === 'out') {
        barColor = 'bg-pastel-coral';
        statusLabel = 'Out';
        statusBtnClass = 'bg-pastel-coral/15 border-pastel-coral/40 text-pastel-coral hover:bg-pastel-coral/25';
      }

      const useMeFirstBtnClass = isUseMeFirst
        ? 'bg-pastel-coral/20 border-pastel-coral/50 text-pastel-coral'
        : 'bg-dark-elevated border-dark-border text-slate-500 hover:text-pastel-coral hover:border-pastel-coral/40';

      const bottomProgressBar = `
        <div class="absolute bottom-0 left-0 right-0 h-[3px] bg-dark-border/60 overflow-hidden rounded-b-xl">
          <div class="h-full ${barColor} transition-all duration-300" style="width: ${pct}%;"></div>
        </div>
      `;

      // Clean generic display name for list (strip brand, marketing, sizes, packaging terms)
      const rawName = item.name || '';
      let displayName = item.genericName || '';

      if (!displayName) {
        if (typeof extractGenericFoodName === 'function') {
          displayName = extractGenericFoodName(rawName, item.brand);
        } else {
          displayName = rawName;
          if (item.brand && displayName.toLowerCase().includes(item.brand.toLowerCase())) {
            displayName = displayName.replace(new RegExp(`\\b${item.brand}\\b`, 'gi'), '').trim();
          }
          const commonBrandsRegex = /\b(nature valley|chobani|kirkland signature|kirkland|great value|trader joe'?s|simple truth organic|simple truth|kraft|kellogg'?s|general mills|quaker|dannon|fage|stonyfield|silk|oatly|tyson|perdue|hormel|oscar mayer|barilla|de cecco|prego|ragu|campbell'?s|progresso|heinz|hunt'?s|del monte|green giant|birds eye|dole|ocean spray|smucker'?s|jif|skippy|peter pan|mccormick|badia|morton|domino|king arthur|pillsbury|nestle|hershey'?s|ghirardelli|borden|land o'?lakes|tillamook|cabot|kerrygold|lucerne|horizon organic|horizon|fairlife|organic valley|siggi'?s|two good|liberte|yoplait|claritin|advil|tylenol)\b/gi;
          displayName = displayName.replace(commonBrandsRegex, '').trim();
          const marketingFluffRegex = /\b(organic|100%|all natural|natural|non-gmo|original|traditional|classic|premium|grade a|crunchy|delicious|style|creamy|extra firm|firm|whole grain|fat free|low fat|non-fat|gluten free|reduced sodium|low sodium|unsalted|salted|sweetened|unsweetened|family size|party size|value pack|bulk size|club pack|resealable|convenience pack|net wt|fl oz|oz|lb|g|ml)\b/gi;
          displayName = displayName.replace(marketingFluffRegex, '').trim();
          displayName = displayName.replace(/^[-–:,./\s]+/, '').replace(/[-–:,./\s]+$/, '').replace(/\s{2,}/g, ' ').trim();
        }
      }

      // Fallback: If stripping left nothing or only 1 character, restore rawName
      if (!displayName || displayName.length < 2) displayName = rawName;

      return `
        <div class="flex items-center gap-1.5 min-w-0 flex-1">
          <span class="text-slate-200 font-semibold truncate group-hover:text-pastel-mint transition ${isOutOfStock ? 'line-through text-slate-400' : ''}" title="${rawName}${item.brand ? ' (' + item.brand + ')' : ''}">${displayName}</span>
        </div>
        <div class="flex items-center gap-1 shrink-0" onclick="event.stopPropagation()">
          ${lowStockCartAction}
          <button type="button" onclick="event.stopPropagation(); togglePantryUseMeFirst('${item.id}')" class="p-1 rounded-lg border transition flex items-center justify-center ${useMeFirstBtnClass}" title="${isUseMeFirst ? 'Flagged: Use Me First (tap to clear)' : 'Flag as Use Me First'}">
            <i data-lucide="flame" class="w-3.5 h-3.5"></i>
          </button>
          <button type="button" onclick="event.stopPropagation(); cyclePantryStockStatus('${item.id}')" class="${statusBtnClass} border font-bold px-2 py-0.5 rounded-lg cursor-pointer font-mono text-[10.5px] transition active:scale-95" title="Tap to cycle: Have → Half → Low → Out">
            ${statusLabel}
          </button>
          <button type="button" onclick="event.stopPropagation(); deletePantryItem('${item.id}')" class="text-slate-500 hover:text-rose-400 p-0.5" title="Remove ingredient">
            <i data-lucide="x" class="w-3.5 h-3.5"></i>
          </button>
        </div>
        ${bottomProgressBar}
      `;
    }

    function setPantrySortOrder(order) {
      state.pantrySortOrder = order;
      ['expiring', 'name', 'recent'].forEach(o => {
        const btn = document.getElementById(`btn-psort-${o}`);
        if (!btn) return;
        if (o === order) {
          btn.className = "px-1.5 sm:px-2 py-0.5 rounded-lg bg-pastel-butter text-dark-base font-bold text-[10px] sm:text-[10.5px] whitespace-nowrap shadow-sm transition";
        } else {
          btn.className = "px-1.5 sm:px-2 py-0.5 rounded-lg text-slate-400 hover:text-white text-[10px] sm:text-[10.5px] whitespace-nowrap transition";
        }
      });
      saveAppState();
      renderPantry();
    }

    function setPantrySearchQuery(query) {
      state.pantrySearchQuery = (query || '').trim().toLowerCase();
      const clearBtn = document.getElementById('btn-clear-pantry-search');
      if (clearBtn) {
        if (state.pantrySearchQuery) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
      }
      renderPantry();
    }

    function clearPantrySearch() {
      const input = document.getElementById('pantry-search-input');
      if (input) input.value = '';
      setPantrySearchQuery('');
    }

    function renderGroupedPantryCards(containerEl, groups, itemsByGroup) {
      if (!containerEl) return;
      containerEl.innerHTML = '';
      groups.forEach(group => {
        const items = itemsByGroup[group.id] || [];
        if (items.length === 0) return;

        const card = document.createElement('div');
        card.className = "bg-dark-surface border border-dark-border rounded-2xl p-4 space-y-3 shadow-md";
        card.innerHTML = `
          <div class="flex items-center justify-between border-b border-dark-border pb-2">
            <span class="text-xs font-bold ${group.colorClass || 'text-slate-200'} flex items-center gap-1.5">
              <span>${group.icon}</span> ${group.label}
            </span>
            <span class="text-xs text-slate-400 font-mono font-bold">${items.length}</span>
          </div>
          <div class="space-y-2"></div>
        `;
        const listEl = card.lastElementChild;
        items.forEach(({ item, expiryBadge }) => {
          const pill = document.createElement('div');
          pill.className = "relative overflow-hidden flex items-center justify-between p-2.5 rounded-xl bg-dark-base border border-dark-border hover:border-pastel-mint/50 cursor-pointer text-xs gap-1.5 transition shadow-sm group";
          pill.onclick = () => openPantryItemDetailModal(item.id);
          pill.innerHTML = buildPantryItemPillHtml(item, expiryBadge);
          listEl.appendChild(pill);
        });
        containerEl.appendChild(card);
      });
    }

    function renderPantry() {
      renderPantryFilterPills();

      // 1. Calm Zone Lists (4 Merged Storage Groups)
      const zoneLists = {
        fridge: document.getElementById('list-zone-fridge'),
        freezer: document.getElementById('list-zone-freezer'),
        pantry: document.getElementById('list-zone-pantry'),
        spices: document.getElementById('list-zone-spices')
      };
      Object.keys(zoneLists).forEach(k => { if (zoneLists[k]) zoneLists[k].innerHTML = ''; });
      const zoneCounts = { fridge: 0, freezer: 0, pantry: 0, spices: 0 };
      const itemsByType = {};
      const itemsByFormat = {};
      let visibleTotalCount = 0;

      // 2. Clean buckets keyed by master taxonomy (PANTRY_FOOD_TYPES & PANTRY_FORMATS)
      const foodTypesList = typeof PANTRY_FOOD_TYPES !== 'undefined' ? PANTRY_FOOD_TYPES : [];
      const formatsList = typeof PANTRY_FORMATS !== 'undefined' ? PANTRY_FORMATS : [];
      foodTypesList.forEach(t => { itemsByType[t.id] = []; });
      formatsList.forEach(f => { itemsByFormat[f.id] = []; });

      const now = new Date();
      const expiringSoonItems = [];
      const zoneFilter = state.pantryZoneFilter || 'all';
      const typeFilter = state.pantryTypeFilter || 'all';
      const viewMode = state.pantryViewGroup || 'zone';
      const sortOrder = state.pantrySortOrder || 'expiring';
      const searchQ = (state.pantrySearchQuery || '').toLowerCase();

      // Sort pantry items according to chosen sortOrder
      const sortedItems = [...(state.pantry || [])].sort((a, b) => {
        if (sortOrder === 'name') {
          return (a.name || '').localeCompare(b.name || '');
        } else if (sortOrder === 'recent') {
          return (b.dateAdded || '').localeCompare(a.dateAdded || '');
        } else {
          // 'expiring' soonest first; items without exp date go to the bottom
          const aExp = a.expirationDate ? new Date(a.expirationDate).getTime() : Infinity;
          const bExp = b.expirationDate ? new Date(b.expirationDate).getTime() : Infinity;
          return aExp - bExp;
        }
      });

      sortedItems.forEach(item => {
        if (!item.storage) {
          const z = getItemZone(item);
          item.storage = z.startsWith('fridge') ? 'fridge' : (z === 'counter' ? 'counter' : (z === 'freezer' ? 'frozen' : (z === 'cupboard' ? 'cupboard' : 'shelf')));
        }
        if (!item.dateAdded) {
          item.dateAdded = new Date().toISOString().split('T')[0];
        }

        // Check expiration
        let expiryBadge = '';
        let isExpiringSoon = false;
        if (item.expirationDate) {
          const exp = new Date(item.expirationDate);
          const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
          if (diffDays <= 7 && diffDays >= 0) {
            expiryBadge = `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-950/40 text-amber-300 border border-amber-400/30">Exp: ${diffDays}d</span>`;
            expiringSoonItems.push(item.name);
            isExpiringSoon = true;
          } else if (diffDays < 0) {
            expiryBadge = `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-950/40 text-rose-300 border border-rose-400/30">Expired</span>`;
            isExpiringSoon = true;
          }
        }

        const itemZone = getItemZone(item);
        const itemTypes = getItemTypes(item);

        // Zone filter check (matches all 8 zones from PANTRY_ZONES accurately):
        let matchesZone = false;
        if (zoneFilter === 'all') {
          matchesZone = true;
        } else if (zoneFilter === 'fridge') {
          matchesZone = (itemZone === 'fridge-crisper' || itemZone === 'fridge-main' || itemZone === 'fridge-door' || item.storage === 'fridge');
        } else {
          matchesZone = (itemZone === zoneFilter);
        }

        // Type filter check:
        let matchesType = false;
        if (typeFilter === 'all') {
          matchesType = true;
        } else if (typeFilter === 'expiring') {
          matchesType = isExpiringSoon;
        } else {
          matchesType = itemTypes.includes(typeFilter);
        }

        // Format filter check:
        const formatFilter = state.pantryFormatFilter || 'all';
        let matchesFormat = false;
        const itemFormat = (item.format || (typeof inferFoodFormat === 'function' ? inferFoodFormat(item.name, item.storage, item.category) : 'fresh')).toLowerCase();
        if (formatFilter === 'all') {
          matchesFormat = true;
        } else {
          matchesFormat = (itemFormat === formatFilter);
        }

        // Live Pantry Search check:
        let matchesSearch = true;
        if (searchQ) {
          const itemName = (item.name || '').toLowerCase();
          const itemBrand = (item.brand || '').toLowerCase();
          const itemCat = (item.category || '').toLowerCase();
          matchesSearch = itemName.includes(searchQ) || itemBrand.includes(searchQ) || itemCat.includes(searchQ);
        }

        // Cross-filtering pass: must satisfy zone, type, format, and search filters
        if (!matchesZone || !matchesType || !matchesFormat || !matchesSearch) return;
        visibleTotalCount++;

        // Map granular zone into 4 calm storage groups
        const calmZone = (itemZone === 'fridge-crisper' || itemZone === 'fridge-main' || itemZone === 'fridge-door')
          ? 'fridge'
          : (itemZone === 'freezer' ? 'freezer' : (itemZone === 'spices' ? 'spices' : 'pantry'));

        // Populate Zone View:
        if (zoneLists[calmZone]) {
          zoneCounts[calmZone] = (zoneCounts[calmZone] || 0) + 1;
          const pill = document.createElement('div');
          pill.className = "relative overflow-hidden flex items-center justify-between p-2.5 rounded-xl bg-dark-base border border-dark-border hover:border-pastel-mint/50 cursor-pointer text-xs gap-1.5 transition shadow-sm group";
          pill.onclick = () => openPantryItemDetailModal(item.id);
          pill.innerHTML = buildPantryItemPillHtml(item, expiryBadge);
          zoneLists[calmZone].appendChild(pill);
        }

        // Collect into Type & Format buckets:
        const targetTypes = (typeFilter !== 'all' && typeFilter !== 'expiring') ? [typeFilter] : itemTypes;
        targetTypes.forEach(t => {
          if (itemsByType[t]) itemsByType[t].push({ item, expiryBadge });
        });
        if (itemsByFormat[itemFormat]) {
          itemsByFormat[itemFormat].push({ item, expiryBadge });
        }
      });

      // Update zone counters and auto-hide empty storage cards
      const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      ['fridge', 'freezer', 'pantry', 'spices'].forEach(k => {
        setTxt(`count-zone-${k}`, zoneCounts[k]);
        const card = document.getElementById(`card-zone-${k}`);
        if (card) card.classList.toggle('hidden', zoneCounts[k] === 0);
      });

      const gridType = document.getElementById('pantry-grid-type');
      const gridFormat = document.getElementById('pantry-grid-format');
      renderGroupedPantryCards(gridType, foodTypesList, itemsByType);
      renderGroupedPantryCards(gridFormat, formatsList, itemsByFormat);

      const emptyStateEl = document.getElementById('pantry-empty-state');
      if (emptyStateEl) {
        emptyStateEl.classList.toggle('hidden', visibleTotalCount > 0);
      }

      setTxt('pantry-total-count-badge', (state.pantry || []).length);

      // Make sure active grid matches viewMode
      const gridZone = document.getElementById('pantry-grid-zone');
      if (gridZone) gridZone.classList.toggle('hidden', viewMode === 'type' || viewMode === 'format');
      if (gridType) gridType.classList.toggle('hidden', viewMode !== 'type');
      if (gridFormat) gridFormat.classList.toggle('hidden', viewMode !== 'format');

      // Render Use Me First strip and check expiring soon alert
      renderUseMeFirstStrip();
      checkExpiringSoonAlerts(expiringSoonItems);
      if (window.lucide) lucide.createIcons();
    }

    function checkExpiringSoonAlerts(items) {
      const pantryBanner = document.getElementById('pantry-expiring-alert');
      const pantryText = document.getElementById('pantry-expiring-alert-text');
      const chefBanner = document.getElementById('chef-expiring-alert');
      const chefText = document.getElementById('chef-expiring-alert-text');
      const hasExpiring = items && items.length > 0;
      const msg = hasExpiring ? `Ingredients expiring soon: ${items.slice(0, 3).join(', ')}. Use them up in your next recipe!` : '';

      if (pantryBanner) pantryBanner.classList.add('hidden');
      if (chefBanner) {
        if (hasExpiring) chefBanner.classList.remove('hidden');
        else chefBanner.classList.add('hidden');
      }
      if (chefText && hasExpiring) chefText.textContent = msg;
    }

    function prioritizeExpiringIngredients() {
      const chips = document.querySelectorAll('#reverse-chef-pantry-chips input[type="checkbox"]');
      chips.forEach(cb => {
        cb.checked = true;
      });
      goToReverseChefStep(2);
      sendSousChefQuickPrompt("Create a delicious recipe prioritizing my ingredients that are expiring soon!");
    }

    // Pantry Item Detail Modal (Nutritional Summary & Dates)
    state.activePantryDetailItem = null;
    state.activePantryPortionScale = 1.0;

    function renderMicroBarRow(standardKey, standardDef, value, isVerified = false) {
      const hasExplicitValue = value !== null && value !== undefined && value !== '' && !isNaN(parseFloat(value));
      const numVal = hasExplicitValue ? parseFloat(value) : 0;

      // Differentiate confirmed 0 vs unentered empty nutrient values
      if (!hasExplicitValue || (numVal === 0 && !isVerified)) {
        const tildeIcon = (typeof renderEstimatedTildeIcon === 'function')
          ? renderEstimatedTildeIcon('No confirmed nutrition facts yet')
          : '<span class="text-amber-300 font-bold mr-1">~</span>';
        return `
          <div class="p-1.5 rounded-xl bg-dark-elevated/50 border border-dark-border/40 text-[10px] opacity-80">
            <div class="flex items-center justify-between mb-0.5">
              <span class="text-slate-400 font-medium flex items-center gap-0.5">${tildeIcon}${standardDef.name}</span>
              <div class="flex items-center gap-1.5 font-mono">
                <span class="text-slate-500 font-bold">—</span>
                <span class="text-slate-600 text-[9px]">(No data)</span>
              </div>
            </div>
            <div class="w-full bg-dark-base rounded-full h-1 overflow-hidden">
              <div class="bg-slate-700/40 h-1 rounded-full" style="width: 0%"></div>
            </div>
          </div>
        `;
      }

      const dv = standardDef.dv || 100;
      const pct = Math.min(Math.round((numVal / dv) * 100), 100);
      const rawPct = Math.round((numVal / dv) * 100);
      const formattedVal = numVal >= 10 ? Math.round(numVal) : (numVal > 0 ? parseFloat(numVal.toFixed(2)) : 0);

      const indicator = isVerified
        ? ((typeof renderVerifiedShieldIcon === 'function') ? renderVerifiedShieldIcon() : '<span class="text-emerald-400 font-bold mr-1">✓</span>')
        : ((typeof renderEstimatedTildeIcon === 'function') ? renderEstimatedTildeIcon() : '<span class="text-amber-300 font-bold mr-1">~</span>');

      const col = (typeof getNutrientProgressColor === 'function')
        ? getNutrientProgressColor(numVal, dv, Boolean(standardDef.isUpperLimit))
        : { textClass: standardDef.color || 'text-slate-300', barClass: standardDef.barColor || 'bg-pastel-mint', status: 'need_more' };

      const statusTag = col.status === 'correct' ? '✓ Optimal' : (col.status === 'too_much' ? '⚠️ High' : '');

      return `
        <div class="p-1.5 rounded-xl bg-dark-elevated/70 border border-dark-border/40 text-[10px]">
          <div class="flex items-center justify-between mb-0.5">
            <span class="text-slate-200 font-medium flex items-center gap-0.5 truncate pr-1">${indicator}${standardDef.name}</span>
            <div class="flex items-center gap-1.5 font-mono shrink-0">
              <span class="text-white font-bold">${formattedVal} ${standardDef.unit}</span>
              <span class="${col.textClass} text-[9px] font-bold">(${rawPct}% DV${statusTag ? ' ' + statusTag : ''})</span>
            </div>
          </div>
          <div class="w-full bg-dark-base rounded-full h-1 overflow-hidden">
            <div class="${col.barClass} h-1 rounded-full transition-all duration-300" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }

    function renderPantryDetailMacroDonut(nut) {
      const container = document.getElementById('pantry-detail-macro-donut');
      if (!container) return;
      const pG = parseFloat(nut.protein) || 0;
      const cG = parseFloat(nut.carbs) || 0;
      const fG = parseFloat(nut.fat) || 0;
      const pKcal = pG * 4;
      const cKcal = cG * 4;
      const fKcal = fG * 9;
      const totalKcal = Math.round(nut.kcal || (pKcal + cKcal + fKcal));
      const macroSum = pKcal + cKcal + fKcal;

      if (macroSum <= 0) {
        container.innerHTML = '';
        return;
      }

      const pPct = Math.round((pKcal / macroSum) * 100);
      const cPct = Math.round((cKcal / macroSum) * 100);
      const fPct = Math.max(0, 100 - pPct - cPct);

      const r = 26;
      const circ = 2 * Math.PI * r;
      const pDash = (pPct / 100) * circ;
      const cDash = (cPct / 100) * circ;
      const fDash = (fPct / 100) * circ;

      const pOffset = 0;
      const cOffset = -pDash;
      const fOffset = -(pDash + cDash);

      container.innerHTML = `
        <div class="flex items-center gap-3 bg-dark-elevated/70 p-2.5 rounded-2xl border border-dark-border/60 w-full justify-around shadow-sm">
          <div class="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 70 70">
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#1e293b" stroke-width="7" />
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#fca5a5" stroke-width="7" stroke-dasharray="${pDash} ${circ - pDash}" stroke-dashoffset="${pOffset}" />
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#6ee7b7" stroke-width="7" stroke-dasharray="${cDash} ${circ - cDash}" stroke-dashoffset="${cOffset}" />
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#fde047" stroke-width="7" stroke-dasharray="${fDash} ${circ - fDash}" stroke-dashoffset="${fOffset}" />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span class="text-[11px] font-black text-pastel-lavender font-mono leading-none">${totalKcal}</span>
              <span class="text-[7px] text-slate-400 font-mono">kcal</span>
            </div>
          </div>
          <div class="space-y-0.5 text-[10px] font-mono">
            <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-pastel-coral"></span><span class="text-slate-300">Protein:</span><strong class="text-pastel-coral">${pPct}%</strong><span class="text-slate-400">(${Math.round(pG)}g)</span></div>
            <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-pastel-mint"></span><span class="text-slate-300">Net Carbs:</span><strong class="text-pastel-mint">${cPct}%</strong><span class="text-slate-400">(${Math.round(cG)}g)</span></div>
            <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-pastel-butter"></span><span class="text-slate-300">Fat:</span><strong class="text-pastel-butter">${fPct}%</strong><span class="text-slate-400">(${Math.round(fG)}g)</span></div>
          </div>
        </div>
      `;
    }

    function scalePantryDetailPortion(scale = 1.0) {
      state.activePantryPortionScale = scale;
      const inp = document.getElementById('pantry-detail-portion-input');
      if (inp && document.activeElement !== inp) {
        inp.value = Math.round(scale * 100) / 100;
      }
      const lbl = document.getElementById('pantry-detail-serving-label');
      if (lbl) {
        lbl.textContent = Math.abs(scale - 1) < 1e-6 ? 'Serving:' : 'Servings:';
      }
      if (state.activePantryDetailItem) {
        renderPantryItemDetailNutrients(state.activePantryDetailItem, scale);
      }
    }

    function stepPantryDetailPortion(delta) {
      const inp = document.getElementById('pantry-detail-portion-input');
      let cur = inp ? parseFloat(inp.value) : (state.activePantryPortionScale ?? 1.0);
      if (isNaN(cur) || cur < 0) cur = 1.0;

      const isHalfStep = Math.abs(cur * 2 - Math.round(cur * 2)) < 1e-6;
      let next;
      if (delta > 0) {
        next = isHalfStep ? cur + 0.5 : Math.ceil(cur * 2) / 2;
        if (cur <= 3.0 && next > 3.0) next = 3.0;
      } else {
        next = isHalfStep ? cur - 0.5 : Math.floor(cur * 2) / 2;
        if (next < 0) next = 0;
      }
      next = Math.round(next * 100) / 100;
      if (inp) inp.value = next;
      scalePantryDetailPortion(next);
    }

    function handlePantryDetailPortionInput(val) {
      const num = parseFloat(val);
      if (isNaN(num) || num < 0) return;
      scalePantryDetailPortion(num);
    }

    function switchPantryNutrientSummaryPage(pageIdx) {
      const p0 = document.getElementById('pantry-nutrient-page-0');
      const p1 = document.getElementById('pantry-nutrient-page-1');
      const title = document.getElementById('pantry-nutrient-page-title');
      const d0 = document.getElementById('dot-pantry-nut-0');
      const d1 = document.getElementById('dot-pantry-nut-1');
      if (!p0 || !p1) return;

      if (pageIdx === 1) {
        p0.classList.add('hidden');
        p1.classList.remove('hidden');
        if (title) {
          title.textContent = 'Healthy Boosters';
          title.className = 'text-[10px] font-bold text-pastel-mint uppercase tracking-wider';
        }
        if (d0) d0.className = 'w-2 h-2 rounded-full bg-slate-600 transition';
        if (d1) d1.className = 'w-2 h-2 rounded-full bg-pastel-mint transition';
      } else {
        p1.classList.add('hidden');
        p0.classList.remove('hidden');
        if (title) {
          title.textContent = 'Sugar, Sodium & Sat Fat';
          title.className = 'text-[10px] font-bold text-slate-300 uppercase tracking-wider';
        }
        if (d0) d0.className = 'w-2 h-2 rounded-full bg-pastel-sky transition';
        if (d1) d1.className = 'w-2 h-2 rounded-full bg-slate-600 transition';
      }
    }

    function logActivePantryDetailPortion() {
      if (!state.activePantryDetailItem) return;
      const scale = state.activePantryPortionScale != null ? state.activePantryPortionScale : 1.0;
      if (scale <= 0) {
        alertBox("Set servings greater than 0 to log.", "Nothing to Log");
        return;
      }
      const panel = document.getElementById('pantry-detail-log-panel');
      const dateInput = document.getElementById('pantry-log-date');
      if (dateInput) {
        dateInput.value = (typeof getTodayStr === 'function') ? getTodayStr() : new Date().toISOString().split('T')[0];
      }
      if (panel) {
        panel.classList.toggle('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function closePantryDetailLogPanel() {
      const panel = document.getElementById('pantry-detail-log-panel');
      if (panel) panel.classList.add('hidden');
    }

    function confirmPantryDetailLog() {
      if (!state.activePantryDetailItem) return;
      const item = state.activePantryDetailItem;
      const nut = item.nutrition || {};
      const scale = state.activePantryPortionScale != null ? state.activePantryPortionScale : 1.0;
      if (scale <= 0) {
        alertBox("Set servings greater than 0 to log.", "Nothing to Log");
        return;
      }

      const mealSelect = document.getElementById('pantry-log-meal');
      const dateInput = document.getElementById('pantry-log-date');

      const meal = mealSelect ? mealSelect.value : 'snack';
      const todayStr = (typeof getTodayStr === 'function') ? getTodayStr() : new Date().toISOString().split('T')[0];
      const logDate = (dateInput && dateInput.value) ? dateInput.value : todayStr;

      if (!Array.isArray(state.foodLog)) state.foodLog = [];

      state.foodLog.push({
        id: `fl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        date: logDate,
        name: `${item.name} (${scale}x)`,
        kcal: Math.round((nut.kcal || 0) * scale),
        protein: Math.round((nut.protein || 0) * scale * 10) / 10,
        carbs: Math.round((nut.carbs || 0) * scale * 10) / 10,
        fat: Math.round((nut.fat || 0) * scale * 10) / 10,
        fiber: Math.round((nut.fiber || 0) * scale * 10) / 10,
        sugar: Math.round((nut.sugar || 0) * scale * 10) / 10,
        satFat: Math.round((nut.satFat || 0) * scale * 10) / 10,
        sodium: Math.round((nut.sodium || 0) * scale),
        meal: meal
      });

      closePantryDetailLogPanel();
      saveAppState();
      if (typeof renderNutrition === 'function') renderNutrition();
      playChime('bell');
      alertBox(`Logged ${scale} serving(s) of "${item.name}" to ${meal}.`, "Logged to Nutrition");
    }

    function renderPantryItemDetailNutrients(item, scale = 1.0) {
      if (!item || !item.nutrition) return;
      const nut = item.nutrition;
      const servingDesc = item.serving || nut.serving || '1 serving';
      const metricUnit = isLiquidPantryItem(item) ? 'ml' : 'g';
      const baseGrams = item.servingGrams || nut.servingGrams || ((item.unit === 'g' || item.unit === 'ml') ? (parseFloat(item.amount) || 100) : 100);
      const viewGrams = Math.round(baseGrams * scale);

      const baseLabel = document.getElementById('pantry-detail-base-serving');
      if (baseLabel) baseLabel.textContent = `• Base: 1 serving = ${servingDesc} (${baseGrams} ${metricUnit})`;
      const viewLabel = document.getElementById('pantry-detail-serving-display');
      if (viewLabel) viewLabel.textContent = `${scale}x serving = ${servingDesc} (${viewGrams} ${metricUnit})`;

      const isVerified = Boolean(item.isVerified || (item.sourceBadge && item.sourceBadge.includes('✓')));
      const verifiedMap = item.verifiedNutrients || nut.verifiedNutrients || (isVerified ? { kcal: true, protein: true, carbs: true, fat: true, fiber: true, sugar: true, satFat: true, sodium: true } : {});

      const kcalEl = document.getElementById('pantry-detail-kcal');
      const protEl = document.getElementById('pantry-detail-protein');
      const carbEl = document.getElementById('pantry-detail-carbs');
      const fatEl = document.getElementById('pantry-detail-fat');
      const fiberEl = document.getElementById('pantry-detail-fiber');
      const sugarEl = document.getElementById('pantry-detail-sugar');
      const satFatEl = document.getElementById('pantry-detail-sat-fat');
      const sodiumEl = document.getElementById('pantry-detail-sodium');

      const scaledKcal = Math.round((nut.kcal || 0) * scale);
      const scaledProt = ((nut.protein || 0) * scale).toFixed(1);
      const scaledCarbs = ((nut.carbs || 0) * scale).toFixed(1);
      const scaledFat = ((nut.fat || 0) * scale).toFixed(1);
      const scaledFiber = ((nut.fiber || 0) * scale).toFixed(1);
      const scaledSugar = ((nut.sugar || 0) * scale).toFixed(1);
      const scaledSatFat = ((nut.satFat || 0) * scale).toFixed(1);
      const scaledSodium = Math.round((nut.sodium || 0) * scale);
      const scaledWater = Math.round((nut.water || item.water || 0) * scale);

      const badgeFor = (key) => {
        const v = Boolean(verifiedMap[key]);
        return (typeof renderNutrientVerificationBadge === 'function')
          ? renderNutrientVerificationBadge(v)
          : (v ? '<span class="text-emerald-400 font-bold mr-0.5">✓</span>' : '<span class="text-amber-300 font-bold mr-0.5">~</span>');
      };

      if (kcalEl) kcalEl.innerHTML = `${badgeFor('kcal')}${scaledKcal}`;
      if (protEl) protEl.innerHTML = `${badgeFor('protein')}${scaledProt}g`;
      if (carbEl) carbEl.innerHTML = `${badgeFor('carbs')}${scaledCarbs}g`;
      if (fatEl) fatEl.innerHTML = `${badgeFor('fat')}${scaledFat}g`;
      if (fiberEl) fiberEl.innerHTML = `${badgeFor('fiber')}${scaledFiber}g`;
      if (sugarEl) sugarEl.innerHTML = `${badgeFor('sugar')}${scaledSugar}g`;
      if (satFatEl) satFatEl.innerHTML = `${badgeFor('satFat')}${scaledSatFat}g`;
      if (sodiumEl) sodiumEl.innerHTML = `${badgeFor('sodium')}${scaledSodium}mg`;

      renderPantryDetailMacroDonut({
        kcal: scaledKcal,
        protein: scaledProt,
        carbs: scaledCarbs,
        fat: scaledFat
      });

      // Render unified macro bars in the same bar format as micronutrients
      const profile = state.userProfile || {};
      const macroGrid = document.getElementById('pantry-macro-bars-grid');
      if (macroGrid) {
        const macroDefs = [
          { key: 'kcal', name: 'Energy (Calories)', unit: 'kcal', dv: profile.dailyCaloriesTarget || 2130, val: scaledKcal },
          { key: 'protein', name: 'Protein', unit: 'g', dv: profile.dailyProteinTarget || 135, val: parseFloat(scaledProt) },
          { key: 'carbs', name: 'Total Carbohydrates', unit: 'g', dv: profile.dailyCarbsTarget || 240, val: parseFloat(scaledCarbs) },
          { key: 'fat', name: 'Total Fat', unit: 'g', dv: profile.dailyFatTarget || 71, val: parseFloat(scaledFat) },
          { key: 'fiber', name: 'Dietary Fiber', unit: 'g', dv: profile.dailyFiberTarget || 30, val: parseFloat(scaledFiber) },
          { key: 'water', name: 'Water / Moisture', unit: 'ml', dv: profile.dailyWaterTargetMl || 2700, val: scaledWater },
          { key: 'sugar', name: 'Total Sugars', unit: 'g', dv: 50, isUpperLimit: true, val: parseFloat(scaledSugar) },
          { key: 'satFat', name: 'Saturated Fat', unit: 'g', dv: 20, isUpperLimit: true, val: parseFloat(scaledSatFat) },
          { key: 'sodium', name: 'Sodium', unit: 'mg', dv: profile.dailySodiumTarget || 2300, isUpperLimit: true, val: scaledSodium }
        ];
        macroGrid.innerHTML = macroDefs.map(m => renderMicroBarRow(m.key, m, m.val, Boolean(verifiedMap[m.key]))).join('');
      }

      // Render all 13 vitamins and all 14 minerals scaled proportionally
      const standards = (typeof window !== 'undefined' && window.DAILY_NUTRITION_STANDARDS) ? window.DAILY_NUTRITION_STANDARDS : (typeof DAILY_NUTRITION_STANDARDS !== 'undefined' ? DAILY_NUTRITION_STANDARDS : null);
      const micros = nut.micros || {};
      const vitGrid = document.getElementById('pantry-micro-vitamins-grid');
      const minGrid = document.getElementById('pantry-micro-minerals-grid');
      const topNutrientsList = document.getElementById('pantry-top-nutrients-list');

      // Calculate Top 4 Nutritional Contributions by % Daily Value
      if (topNutrientsList) {
        const candidateNutrients = [];

        // 1. Core macros with meaningful targets
        if (scaledProt > 0) {
          const dvP = profile.dailyProteinTarget || 135;
          candidateNutrients.push({
            name: 'Protein',
            val: parseFloat(scaledProt),
            unit: 'g',
            dv: dvP,
            pct: Math.round((parseFloat(scaledProt) / dvP) * 100),
            icon: '🥩',
            color: 'text-pastel-coral',
            barColor: 'bg-pastel-coral',
            isVerified: Boolean(verifiedMap.protein)
          });
        }
        if (scaledFiber > 0) {
          const dvFib = profile.dailyFiberTarget || 30;
          candidateNutrients.push({
            name: 'Dietary Fiber',
            val: parseFloat(scaledFiber),
            unit: 'g',
            dv: dvFib,
            pct: Math.round((parseFloat(scaledFiber) / dvFib) * 100),
            icon: '🌾',
            color: 'text-pastel-mint',
            barColor: 'bg-emerald-400',
            isVerified: Boolean(verifiedMap.fiber)
          });
        }

        // 2. All vitamins & minerals
        if (standards) {
          Object.keys(standards).forEach(k => {
            const rawVal = micros[k];
            if (rawVal != null && rawVal > 0) {
              const scaledVal = rawVal * scale;
              const def = standards[k];
              const pct = Math.round((scaledVal / def.dv) * 100);
              const icon = def.type === 'vitamin' ? '☀️' : '⚡';
              candidateNutrients.push({
                name: def.name,
                val: scaledVal >= 10 ? Math.round(scaledVal) : parseFloat(scaledVal.toFixed(1)),
                unit: def.unit,
                dv: def.dv,
                pct: pct,
                icon: icon,
                color: def.color || 'text-pastel-sky',
                barColor: def.barColor || 'bg-pastel-sky',
                isVerified: Boolean(verifiedMap[k])
              });
            }
          });
        }

        // Sort by highest % Daily Value first
        candidateNutrients.sort((a, b) => b.pct - a.pct);
        const top4 = candidateNutrients.slice(0, 4);

        if (top4.length > 0) {
          topNutrientsList.innerHTML = top4.map(n => {
            const widthPct = Math.min(100, Math.max(8, n.pct));
            const indicator = n.isVerified
              ? ((typeof renderVerifiedShieldIcon === 'function') ? renderVerifiedShieldIcon() : '<span class="text-emerald-400 font-bold mr-0.5">✓</span>')
              : ((typeof renderEstimatedTildeIcon === 'function') ? renderEstimatedTildeIcon() : '<span class="text-amber-300 font-bold mr-0.5">~</span>');

            return `
              <div class="p-2 rounded-xl bg-dark-elevated border border-dark-border/70 text-xs shadow-sm">
                <div class="flex items-center justify-between mb-1">
                  <div class="flex items-center gap-1.5 font-bold text-white min-w-0 truncate">
                    <span class="text-xs shrink-0">${n.icon}</span>
                    <span class="truncate">${n.name}</span>
                    ${indicator}
                  </div>
                  <div class="flex items-center gap-1.5 font-mono shrink-0">
                    <span class="text-white font-bold">${n.val} ${n.unit}</span>
                    <span class="${n.color} font-extrabold text-[11px] bg-dark-base px-1.5 py-0.5 rounded-md border border-dark-border/50">
                      ${n.pct}% DV
                    </span>
                  </div>
                </div>
                <div class="w-full bg-dark-base rounded-full h-1.5 overflow-hidden">
                  <div class="${n.barColor} h-1.5 rounded-full transition-all duration-300" style="width: ${widthPct}%"></div>
                </div>
              </div>
            `;
          }).join('');
        } else {
          topNutrientsList.innerHTML = `
            <div class="p-2.5 rounded-xl bg-dark-elevated/40 border border-dark-border/40 text-center text-[11px] text-slate-400">
              No significant vitamins, minerals, or active fiber recorded for this item.
            </div>
          `;
        }
      }

      if (standards) {
        if (vitGrid) {
          vitGrid.innerHTML = Object.keys(standards)
            .filter(k => standards[k].type === 'vitamin')
            .map(k => renderMicroBarRow(k, standards[k], micros[k] != null ? micros[k] * scale : null, Boolean(verifiedMap[k])))
            .join('');
        }
        if (minGrid) {
          minGrid.innerHTML = Object.keys(standards)
            .filter(k => standards[k].type === 'mineral')
            .map(k => renderMicroBarRow(k, standards[k], micros[k] != null ? micros[k] * scale : null, Boolean(verifiedMap[k])))
            .join('');
        }
      }
    }

    function togglePantryDetailNutritionCard() {
      const body = document.getElementById('pantry-detail-nutrition-body');
      const chevron = document.getElementById('icon-chevron-pantry-nutrition');
      if (!body) return;
      const isHidden = body.classList.contains('hidden');
      body.classList.toggle('hidden', !isHidden);
      if (chevron) chevron.style.transform = isHidden ? 'rotate(180deg)' : '';
      if (window.lucide) lucide.createIcons();
    }

    function togglePantryFullNutritionBreakdown() {
      const panel = document.getElementById('pantry-full-nutrition-panel');
      const text = document.getElementById('text-toggle-pantry-full-nutrition');
      const icon = document.getElementById('icon-toggle-pantry-full-nutrition');
      if (!panel) return;

      const isHidden = panel.classList.contains('hidden');
      if (isHidden) {
        panel.classList.remove('hidden');
        if (text) text.textContent = 'Collapse to Top 4 Highlights';
        if (icon) icon.setAttribute('data-lucide', 'chevron-up');
      } else {
        panel.classList.add('hidden');
        if (text) text.textContent = 'View Full Nutrition Breakdown';
        if (icon) icon.setAttribute('data-lucide', 'chevron-down');
      }
      if (window.lucide) lucide.createIcons();
    }

    function switchPantryMicroTab(tab) {
      const vitTab = document.getElementById('tab-pantry-micro-vitamins');
      const minTab = document.getElementById('tab-pantry-micro-minerals');
      const vitGrid = document.getElementById('pantry-micro-vitamins-grid');
      const minGrid = document.getElementById('pantry-micro-minerals-grid');

      if (tab === 'minerals') {
        if (minGrid) minGrid.classList.remove('hidden');
        if (vitGrid) vitGrid.classList.add('hidden');
        if (minTab) {
          minTab.className = "px-2 py-0.5 rounded-md bg-pastel-mint text-dark-base font-bold transition";
        }
        if (vitTab) {
          vitTab.className = "px-2 py-0.5 rounded-md text-slate-400 hover:text-white transition";
        }
      } else {
        if (vitGrid) vitGrid.classList.remove('hidden');
        if (minGrid) minGrid.classList.add('hidden');
        if (vitTab) {
          vitTab.className = "px-2 py-0.5 rounded-md bg-pastel-sky text-dark-base font-bold transition";
        }
        if (minTab) {
          minTab.className = "px-2 py-0.5 rounded-md text-slate-400 hover:text-white transition";
        }
      }
    }

    function openManualNutritionModalForActivePantryItem(options = {}) {
      if (!state.activePantryDetailItem) return;
      const item = state.activePantryDetailItem;
      if (typeof openManualNutritionModal === 'function') {
        openManualNutritionModal({
          barcode: item.barcode || '',
          name: item.name || '',
          brand: item.brand || '',
          genericName: item.genericName || '',
          amount: item.amount != null ? item.amount : 1,
          stockStatus: (typeof getPantryStockStatus === 'function') ? getPantryStockStatus(item) : (item.stockStatus || 'have'),
          unit: item.unit || 'items',
          serving: item.serving || item.nutrition?.serving || '1 serving',
          servingGrams: item.servingGrams || item.nutrition?.servingGrams || 100,
          servingsPerContainer: item.servingsPerContainer || item.nutrition?.servingsPerContainer || 1,
          category: item.category || 'produce',
          format: item.format || 'fresh',
          storage: item.storage || 'fridge-main',
          schemaVersion: item.schemaVersion || 0,
          verifiedNutrients: item.verifiedNutrients || item.nutrition?.verifiedNutrients || {},
          usdaSupplementSource: item.usdaSupplementSource || item.nutrition?.usdaSupplementSource || '',
          isVerified: item.isVerified,
          nutrition: item.nutrition,
          isPantryEdit: true,
          pantryItemId: item.id,
          focusLabelScan: Boolean(options && options.focusLabelScan)
        });
      }
    }

    function updatePantryDetailSmartExpirationTip() {
      if (!state.activePantryDetailItem) return;
      const item = state.activePantryDetailItem;
      const nameInput = document.getElementById('pantry-detail-name-input');
      const catSelect = document.getElementById('pantry-detail-category-select');
      const name = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : (item.name || '');
      const cat = catSelect ? catSelect.value : (item.category || 'produce');
      const storage = item.storage || 'fridge-main';
      const format = item.format || 'fresh';

      const est = calculateSmartExpiration(name, cat, storage, format);
      const pill = document.getElementById('pantry-detail-smart-exp-pill');
      if (pill) {
        pill.textContent = `Est: ${est.label}`;
      }
      return est;
    }

    function applySmartPantryDetailExpiration() {
      if (!state.activePantryDetailItem) return;
      const est = updatePantryDetailSmartExpirationTip();
      if (!est) return;
      const dateExpInput = document.getElementById('pantry-detail-date-exp');
      if (dateExpInput) {
        const d = new Date();
        d.setDate(d.getDate() + est.days);
        dateExpInput.value = d.toISOString().split('T')[0];
        if (state.activePantryDetailItem) {
          state.activePantryDetailItem.expirationDate = dateExpInput.value;
        }
      }
      playChime('bell');
    }

    function updatePantryDetailStockBar() {
      const amtInput = document.getElementById('pantry-detail-amount');
      const remInput = document.getElementById('pantry-detail-amount-remaining');
      const bar = document.getElementById('pantry-detail-stock-bar');
      const pctLabel = document.getElementById('pantry-detail-stock-pct');
      if (!bar || !pctLabel) return;

      const totalAmt = amtInput ? (parseFloat(amtInput.value) || 0) : 1;
      const remAmt = remInput ? (parseFloat(remInput.value) || 0) : 0;
      let pct = 100;
      if (totalAmt > 0) {
        pct = Math.min(100, Math.max(0, Math.round((remAmt / totalAmt) * 100)));
      } else if (remAmt <= 0) {
        pct = 0;
      }

      let barColor = 'bg-pastel-mint';
      let textColor = 'text-pastel-mint';
      if (pct <= 25) {
        barColor = 'bg-pastel-coral';
        textColor = 'text-pastel-coral';
      } else if (pct <= 50) {
        barColor = 'bg-amber-400';
        textColor = 'text-amber-300';
      }

      bar.style.width = `${pct}%`;
      bar.className = `h-full ${barColor} rounded-full transition-all duration-300`;
      pctLabel.textContent = `${pct}%`;
      pctLabel.className = `text-[10px] font-mono font-bold ${textColor} shrink-0`;
    }

    function showPantryDetailFreshnessInfo() {
      const overlay = document.getElementById('pantry-detail-freshness-overlay');
      const textEl = document.getElementById('pantry-detail-freshness-overlay-text');
      if (!overlay || !textEl || !state.activePantryDetailItem) return;

      if (!overlay.classList.contains('hidden')) {
        overlay.classList.add('hidden');
        return;
      }

      const item = state.activePantryDetailItem;
      const nameInput = document.getElementById('pantry-detail-name-input');
      const catSelect = document.getElementById('pantry-detail-category-select');
      const name = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : (item.name || 'this item');
      const cat = catSelect ? catSelect.value : (item.category || 'produce');
      const storage = item.storage || 'fridge-main';
      const format = item.format || 'fresh';

      const est = calculateSmartExpiration(name, cat, storage, format);
      const dateExpInput = document.getElementById('pantry-detail-date-exp');
      let daysMsg = '';
      if (dateExpInput && dateExpInput.value) {
        const exp = new Date(dateExpInput.value);
        const now = new Date();
        const diff = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
        if (diff < 0) daysMsg = `Expired ${Math.abs(diff)} day(s) ago. `;
        else if (diff === 0) daysMsg = `Expires today. `;
        else daysMsg = `${diff} day(s) left. `;
      }

      textEl.textContent = `${daysMsg}Estimated ${est.label} for ${format} ${cat} in ${storage.replace('-', ' ')}.`;
      overlay.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closePantryDetailFreshnessOverlay() {
      const overlay = document.getElementById('pantry-detail-freshness-overlay');
      if (overlay) overlay.classList.add('hidden');
    }

    function markPantryDetailEmpty() {
      const remInput = document.getElementById('pantry-detail-amount-remaining');
      if (remInput) {
        remInput.value = 0;
        remInput.dataset.linked = '0';
      }
      if (state.activePantryDetailItem) {
        state.activePantryDetailItem.amountRemaining = 0;
      }
      updatePantryDetailStockBar();
      playChime('bell');
      alertBox("Item marked as empty (0 remaining). You can save or add it to your shopping list.", "Stock Updated");
    }

    function moveActivePantryDetailToShoppingList() {
      if (!state.activePantryDetailItem) return;
      const item = state.activePantryDetailItem;
      const nameInput = document.getElementById('pantry-detail-name-input');
      const catSelect = document.getElementById('pantry-detail-category-select');
      const finalName = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : item.name;
      const finalCat = (catSelect && catSelect.value) ? catSelect.value : (item.category || 'produce');

      if (!Array.isArray(state.shoppingList)) state.shoppingList = [];
      const qtyStr = `${item.amount || 1} ${item.unit || 'items'}`;
      state.shoppingList.push({
        id: `shop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: finalName,
        quantity: qtyStr,
        category: finalCat,
        checked: false,
        source: 'Pantry Detail Restock'
      });

      saveAppState();
      if (typeof renderShoppingList === 'function') renderShoppingList();
      if (typeof updateShoppingBadges === 'function') updateShoppingBadges();
      playChime('bell');
      alertBox(`Added "${finalName}" (${qtyStr}) to your Shopping List!`, "Added to Groceries");
    }

    function setPantryDetailStockStatus(status) {
      const valid = ['have', 'half', 'low', 'out'].includes(status) ? status : 'have';
      if (state.activePantryDetailItem) {
        state.activePantryDetailItem.stockStatus = valid;
        if (valid === 'out') {
          state.activePantryDetailItem.useMeFirst = false;
          updatePantryDetailUseMeFirstUI(false);
        }
      }
      const styles = {
        have: 'py-2 rounded-xl border border-pastel-mint bg-pastel-mint/20 text-pastel-mint font-bold text-xs transition active:scale-95',
        half: 'py-2 rounded-xl border border-pastel-sky bg-pastel-sky/20 text-pastel-sky font-bold text-xs transition active:scale-95',
        low: 'py-2 rounded-xl border border-pastel-butter bg-pastel-butter/20 text-pastel-butter font-bold text-xs transition active:scale-95',
        out: 'py-2 rounded-xl border border-pastel-coral bg-pastel-coral/20 text-pastel-coral font-bold text-xs transition active:scale-95'
      };
      const inactive = 'py-2 rounded-xl border border-dark-border bg-dark-elevated text-slate-300 hover:text-white font-semibold text-xs transition active:scale-95';
      ['have', 'half', 'low', 'out'].forEach(s => {
        const btn = document.getElementById(`btn-pantry-status-${s}`);
        if (btn) btn.className = (s === valid) ? styles[s] : inactive;
      });
    }

    function updatePantryDetailUseMeFirstUI(isOn) {
      const btn = document.getElementById('btn-pantry-detail-use-me-first');
      if (!btn) return;
      if (isOn) {
        btn.textContent = 'On';
        btn.className = 'px-3 py-1.5 rounded-xl bg-pastel-coral/20 border border-pastel-coral text-pastel-coral font-bold text-[11px] transition shrink-0';
      } else {
        btn.textContent = 'Off';
        btn.className = 'px-3 py-1.5 rounded-xl bg-dark-elevated border border-dark-border text-slate-300 font-bold text-[11px] transition shrink-0';
      }
    }

    function togglePantryDetailUseMeFirst() {
      if (!state.activePantryDetailItem) return;
      const next = !Boolean(state.activePantryDetailItem.useMeFirst);
      state.activePantryDetailItem.useMeFirst = next;
      if (next && getPantryStockStatus(state.activePantryDetailItem) === 'out') {
        setPantryDetailStockStatus('have');
      }
      updatePantryDetailUseMeFirstUI(next);
    }

    function updatePantryDetailOptionalDateLabel() {
      const dateInput = document.getElementById('pantry-detail-date-exp');
      const label = document.getElementById('pantry-detail-optional-date-label');
      if (!label) return;
      const val = dateInput ? (dateInput.value || '').trim() : '';
      label.textContent = val ? `Optional Date (${val})` : 'Optional Date (None set)';
    }

    function togglePantryDetailOptionalDate() {
      const container = document.getElementById('pantry-optional-date-container');
      const chevron = document.getElementById('icon-chevron-dates');
      if (!container) return;
      const isHidden = container.classList.contains('hidden');
      container.classList.toggle('hidden', !isHidden);
      if (chevron) chevron.style.transform = isHidden ? 'rotate(180deg)' : '';
    }

    function clearPantryDetailOptionalDate() {
      const dateInput = document.getElementById('pantry-detail-date-exp');
      if (dateInput) dateInput.value = '';
      if (state.activePantryDetailItem) state.activePantryDetailItem.expirationDate = '';
      updatePantryDetailOptionalDateLabel();
    }

    function togglePantryDetailNutritionCard() {
      const body = document.getElementById('pantry-detail-nutrition-body');
      const chevron = document.getElementById('icon-chevron-pantry-nutrition');
      if (!body) return;
      const isHidden = body.classList.contains('hidden');
      body.classList.toggle('hidden', !isHidden);
      if (chevron) chevron.style.transform = isHidden ? 'rotate(180deg)' : '';
      if (window.lucide) lucide.createIcons();
    }

    function openPantryItemDetailModal(idOrItem, options = {}) {
      const item = (typeof idOrItem === 'object' && idOrItem !== null)
        ? idOrItem
        : (state.pantry || []).find(p => p.id === idOrItem);
      if (!item) return;
      state.activePantryDetailItem = item;
      state.activePantryPortionScale = 1.0;

      const modal = document.getElementById('pantry-item-detail-modal');
      const nameInput = document.getElementById('pantry-detail-name-input');
      const catSelect = document.getElementById('pantry-detail-category-select');
      const verifiedBadge = document.getElementById('pantry-detail-verified-badge');
      const dateExpInput = document.getElementById('pantry-detail-date-exp');
      const useFirstNoteInput = document.getElementById('pantry-detail-use-me-first-note');

      if (nameInput) nameInput.value = item.name || '';
      if (catSelect) catSelect.value = item.category || 'vegetables';

      const amtInput = document.getElementById('pantry-detail-amount');
      if (amtInput) amtInput.value = (item.amount != null && item.amount !== '') ? item.amount : '';
      setPantryDetailUnit(item.unit || 'items');
      setPantryDetailStockStatus(getPantryStockStatus(item));

      updatePantryDetailUseMeFirstUI(Boolean(item.useMeFirst) && getPantryStockStatus(item) !== 'out');
      if (useFirstNoteInput) useFirstNoteInput.value = item.useMeFirstNote || '';

      // Find unified match across recipes, USDA whole foods, or barcode catalog
      const unifiedMatches = (typeof getUnifiedFoodOrMeal === 'function') ? getUnifiedFoodOrMeal(item.name) : [];
      const unifiedRef = unifiedMatches.find(u => u.pantryItemId !== item.id) || unifiedMatches[0] || null;
      const match = (typeof findClosestUsdaFood === 'function') ? findClosestUsdaFood(item.name, item.category) : null;

      if (!item.serving) item.serving = item.nutrition?.serving || unifiedRef?.serving || match?.serving || '1 serving';
      if (!item.servingGrams) item.servingGrams = item.nutrition?.servingGrams || unifiedRef?.servingGrams || match?.servingGrams || 100;

      if (!item.nutrition) {
        const estKcal = unifiedRef?.kcal ?? match?.kcal ?? (item.kcal || (item.category === 'protein' ? 180 : (item.category === 'produce' ? 45 : 120)));
        const estProt = unifiedRef?.protein ?? match?.protein ?? (item.protein || (item.category === 'protein' ? 24 : 2));
        const estCarbs = unifiedRef?.carbs ?? match?.carbs ?? (item.carbs || (item.category === 'produce' ? 8 : (item.category === 'grains' ? 28 : 2)));
        const estFat = unifiedRef?.fat ?? match?.fat ?? (item.fat || (item.category === 'protein' ? 6 : 0.5));
        const estFiber = unifiedRef?.fiber ?? match?.fiber ?? (item.fiber || (item.category === 'produce' ? 3 : 0));
        const estSodium = unifiedRef?.sodium ?? match?.sodium ?? item.sodium ?? 45;

        const estMicros = unifiedRef?.micros || match?.micros || ((typeof estimateMicronutrientsForFood === 'function')
          ? estimateMicronutrientsForFood(item.category, estKcal, estProt, estCarbs, estFat, item.name, item.servingGrams)
          : {});

        item.nutrition = {
          kcal: estKcal,
          protein: estProt,
          carbs: estCarbs,
          fat: estFat,
          fiber: estFiber,
          sugar: item.sugar ?? unifiedRef?.sugar ?? match?.sugar ?? (item.category === 'produce' ? 2.5 : 0),
          satFat: item.satFat ?? unifiedRef?.satFat ?? match?.satFat ?? (item.category === 'protein' ? 1.5 : 0.1),
          sodium: estSodium,
          water: item.water ?? unifiedRef?.water ?? match?.water ?? 0,
          serving: item.serving,
          servingGrams: item.servingGrams,
          verifiedNutrients: item.verifiedNutrients || unifiedRef?.verifiedNutrients || {},
          micros: estMicros
        };
      } else if (!item.nutrition.micros || Object.keys(item.nutrition.micros).length === 0) {
        if (unifiedRef?.micros && Object.keys(unifiedRef.micros).length > 0) {
          item.nutrition.micros = unifiedRef.micros;
        } else if (typeof estimateMicronutrientsForFood === 'function') {
          item.nutrition.micros = estimateMicronutrientsForFood(item.category, item.nutrition.kcal, item.nutrition.protein, item.nutrition.carbs, item.nutrition.fat, item.name, item.servingGrams);
        }
      }

      // Render scaled nutrients (default 1.0x) and update collapsed summary line
      renderPantryItemDetailNutrients(item, 1.0);
      const health = (typeof evaluateFoodDataHealth === 'function') ? evaluateFoodDataHealth(item) : null;
      const collapsedSummary = document.getElementById('pantry-detail-nutrition-collapsed-summary');
      if (collapsedSummary) {
        const k = Math.round(item.nutrition?.kcal || 0);
        const srv = item.serving || item.nutrition?.serving || '1 serving';
        const baseText = k > 0 ? `${k} kcal / ${srv} — tap to view or log` : 'Tap to view macros, servings & log food';
        collapsedSummary.textContent = (health && health.needsRescan) ? `${baseText} • Rescan label?` : baseText;
      }

      const healthBox = document.getElementById('pantry-detail-data-health-box');
      if (healthBox) {
        if (health && health.needsRescan) {
          const reasonItems = (health.reasons || []).slice(0, 2).map(r => `<li class="leading-snug">${r}</li>`).join('');
          healthBox.innerHTML = `
            <div class="p-2.5 rounded-xl bg-amber-950/25 border border-amber-400/35 space-y-2 text-[11px]">
              <div class="flex items-start gap-2">
                <i data-lucide="alert-circle" class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"></i>
                <div class="min-w-0 flex-1">
                  <span class="font-bold text-amber-200 block leading-tight">${health.headline}</span>
                  ${reasonItems ? `<ul class="text-slate-300 text-[10.5px] mt-1 space-y-0.5 list-disc pl-3.5">${reasonItems}</ul>` : ''}
                </div>
              </div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button type="button" onclick="openManualNutritionModalForActivePantryItem({ focusLabelScan: true })" class="flex-1 min-w-[150px] px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-amber-200 font-bold text-[11px] flex items-center justify-center gap-1.5 transition">
                  <i data-lucide="camera" class="w-3.5 h-3.5 shrink-0"></i>
                  <span>Rescan Nutrition Label</span>
                </button>
                <button type="button" onclick="openManualNutritionModalForActivePantryItem()" class="px-3 py-1.5 rounded-lg bg-dark-elevated hover:bg-slate-700 border border-dark-border text-slate-200 font-semibold text-[11px] transition shrink-0">
                  Edit
                </button>
              </div>
            </div>
          `;
          healthBox.classList.remove('hidden');
        } else if (health) {
          healthBox.innerHTML = `
            <div class="px-2.5 py-1.5 rounded-xl bg-emerald-950/20 border border-emerald-400/25 flex items-center justify-between gap-2 text-[10.5px]">
              <span class="text-emerald-300 font-medium flex items-center gap-1.5 min-w-0 truncate">
                <i data-lucide="shield-check" class="w-3.5 h-3.5 shrink-0"></i>
                <span class="truncate">${health.headline}</span>
              </span>
              <button type="button" onclick="openManualNutritionModalForActivePantryItem({ focusLabelScan: true })" class="text-slate-300 hover:text-white underline underline-offset-2 font-semibold shrink-0">
                Rescan
              </button>
            </div>
          `;
          healthBox.classList.remove('hidden');
        } else {
          healthBox.innerHTML = '';
          healthBox.classList.add('hidden');
        }
      }

      const microEl = document.getElementById('pantry-detail-micros');
      if (microEl) microEl.textContent = '';

      if (verifiedBadge) {
        const isVerified = Boolean(item.isVerified || (item.sourceBadge && item.sourceBadge.includes('✓')));
        if (isVerified) {
          const shield = (typeof renderVerifiedShieldIcon === 'function') ? renderVerifiedShieldIcon() : '✓';
          verifiedBadge.innerHTML = `${shield} ${(item.sourceBadge || (match ? "Verified USDA Whole Food" : "Verified Nutrition")).replace(/^✓\s*/, '')}`;
          verifiedBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/40 text-emerald-300 border border-emerald-400/30 inline-flex items-center gap-0.5";
        } else {
          const tilde = (typeof renderEstimatedTildeIcon === 'function') ? renderEstimatedTildeIcon() : '~';
          verifiedBadge.innerHTML = `${tilde} Estimated Nutrition`;
          verifiedBadge.className = "px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/40 text-amber-300 border border-amber-400/30 inline-flex items-center gap-0.5";
        }
      }

      // Optional Date: never auto-fill a guessed expiration date; keep blank unless user set one
      if (dateExpInput) {
        dateExpInput.value = item.expirationDate || '';
      }
      updatePantryDetailOptionalDateLabel();

      const activeStorage = item.storage || getItemZone(item);
      setPantryDetailStorage(activeStorage);

      const activeFormat = item.format || (typeof inferFoodFormat === 'function' ? inferFoodFormat(item.name, activeStorage, item.category) : 'fresh');
      setPantryDetailFormat(activeFormat);

      const activeCategory = (item.category === 'produce' || !item.category)
        ? (typeof getItemTypes === 'function' && getItemTypes(item).includes('fruits') ? 'fruits' : 'vegetables')
        : (item.category === 'condiments' ? 'spices' : item.category);
      setPantryDetailCategory(activeCategory);

      // Ensure all 3 open layout sections, optional date, and nutrition card start collapsed on open
      const tabActiveBorders = {
        storage: 'border-pastel-sky',
        format: 'border-pastel-mint',
        category: 'border-pastel-butter'
      };
      ['storage', 'format', 'category'].forEach(s => {
        const c = document.getElementById(`pantry-detail-section-${s}`);
        const tabBtn = document.getElementById(`btn-toggle-pantry-${s}-open`);
        if (c) c.classList.add('hidden');
        if (tabBtn) {
          tabBtn.classList.remove(tabActiveBorders[s]);
          tabBtn.classList.add('border-dark-border');
        }
      });

      const optDateBox = document.getElementById('pantry-optional-date-container');
      const datesChevron = document.getElementById('icon-chevron-dates');
      if (optDateBox) optDateBox.classList.add('hidden');
      if (datesChevron) datesChevron.style.transform = '';

      const nutBody = document.getElementById('pantry-detail-nutrition-body');
      const nutCardChevron = document.getElementById('icon-chevron-pantry-nutrition');
      if (nutBody) nutBody.classList.add('hidden');
      if (nutCardChevron) nutCardChevron.style.transform = '';

      closePantryDetailLogPanel();

      // Ensure full nutrition breakdown inside nutrition card also starts collapsed
      const nutPanel = document.getElementById('pantry-full-nutrition-panel');
      const nutText = document.getElementById('text-toggle-pantry-full-nutrition');
      const nutIcon = document.getElementById('icon-toggle-pantry-full-nutrition');
      if (nutPanel) nutPanel.classList.add('hidden');
      if (nutText) nutText.textContent = 'View Full Nutrition Breakdown';
      if (nutIcon) nutIcon.setAttribute('data-lucide', 'chevron-down');

      const deleteBtn = document.getElementById('btn-pantry-detail-delete');
      const saveBtn = document.getElementById('btn-pantry-detail-save');
      const isPendingNew = Boolean(item.isPendingNewPantryItem);
      if (deleteBtn) deleteBtn.classList.toggle('hidden', isPendingNew);
      if (saveBtn) {
        if (isPendingNew) {
          saveBtn.textContent = (state.kitchenSubTab === 'shopping') ? 'Add to Shopping List' : 'Add to Pantry';
        } else {
          saveBtn.textContent = 'Save Changes';
        }
      }

      const destWeekEl = document.getElementById('pantry-detail-destination-week');
      const destSecSelect = document.getElementById('pantry-detail-mealplan-section');
      const destBar = document.getElementById('pantry-detail-destination-bar');
      if (destWeekEl) {
        destWeekEl.textContent = (state.activeMealPlanWeek || 'thisWeek') === 'nextWeek' ? 'Next Week' : 'This Week';
      }
      if (destSecSelect && state.kitchenSearchTarget && state.kitchenSearchTarget.section) {
        destSecSelect.value = state.kitchenSearchTarget.section;
      }
      if (destBar) {
        const highlightMealPlan = Boolean(isPendingNew && state.kitchenSearchTarget?.mode === 'mealplan');
        destBar.classList.toggle('border-pastel-lavender', highlightMealPlan);
        destBar.classList.toggle('border-dark-border', !highlightMealPlan);
      }

      if (modal) modal.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
      playChime('bell');
    }

    function togglePantryDetailSection(section) {
      const sections = ['storage', 'format', 'category'];
      const tabActiveBorders = {
        storage: 'border-pastel-sky',
        format: 'border-pastel-mint',
        category: 'border-pastel-butter'
      };
      sections.forEach(s => {
        const container = document.getElementById(`pantry-detail-section-${s}`);
        const tabBtn = document.getElementById(`btn-toggle-pantry-${s}-open`);
        if (!container) return;
        if (s === section) {
          const isHidden = container.classList.contains('hidden');
          container.classList.toggle('hidden', !isHidden);
          if (tabBtn) {
            tabBtn.classList.toggle(tabActiveBorders[s], isHidden);
            tabBtn.classList.toggle('border-dark-border', !isHidden);
          }
        } else {
          container.classList.add('hidden');
          if (tabBtn) {
            tabBtn.classList.remove(tabActiveBorders[s]);
            tabBtn.classList.add('border-dark-border');
          }
        }
      });
      if (window.lucide) lucide.createIcons();
    }

    function closePantryDetailFreshnessOverlay() {
      const overlay = document.getElementById('pantry-detail-freshness-overlay');
      if (overlay) overlay.classList.add('hidden');
    }

    function togglePantryDateDetails() {
      const container = document.getElementById('pantry-extra-dates-container');
      const chevron = document.getElementById('icon-chevron-dates');
      if (!container) return;
      const isHidden = container.classList.contains('hidden');
      container.classList.toggle('hidden', !isHidden);
      if (chevron) {
        chevron.style.transform = isHidden ? 'rotate(180deg)' : '';
      }
      if (window.lucide) lucide.createIcons();
    }

    function setPantryDetailCategory(catVal) {
      if (state.activePantryDetailItem) state.activePantryDetailItem.category = catVal;
      const catSelect = document.getElementById('pantry-detail-category-select');
      if (catSelect) catSelect.value = catVal;

      const catInfo = (typeof getPantryFoodTypeMeta === 'function')
        ? getPantryFoodTypeMeta(catVal)
        : { id: catVal, icon: '🥦', shortLabel: catVal, label: catVal };

      const pillIcon = document.getElementById('pantry-pill-category-icon');
      const pillLabel = document.getElementById('pantry-pill-category-label');
      if (pillIcon) pillIcon.textContent = catInfo.icon;
      if (pillLabel) pillLabel.textContent = catInfo.shortLabel || catInfo.label;

      const allCats = (typeof PANTRY_FOOD_TYPES !== 'undefined') ? PANTRY_FOOD_TYPES : [];
      allCats.forEach(c => {
        const btn = document.getElementById(`btn-pantry-cat-${c.id}`);
        if (!btn) return;
        if (c.id === catInfo.id) {
          btn.className = "h-14 p-1.5 rounded-xl border border-pastel-butter bg-pastel-butter/20 text-white font-bold text-center text-[10px] shadow-sm flex flex-col items-center justify-center gap-0.5";
        } else {
          btn.className = "h-14 p-1.5 rounded-xl bg-dark-elevated border border-dark-border text-slate-400 text-center text-[10px] flex flex-col items-center justify-center gap-0.5";
        }
      });

      updatePantryDetailSmartExpirationTip();
    }

    function closePantryItemDetailModal() {
      const modal = document.getElementById('pantry-item-detail-modal');
      if (modal) modal.classList.add('hidden');
      state.activePantryDetailItem = null;
    }

    function setPantryDetailStorage(storageType) {
      if (state.activePantryDetailItem) state.activePantryDetailItem.storage = storageType;
      const zoneInfo = (typeof getPantryZoneMeta === 'function')
        ? getPantryZoneMeta(storageType)
        : { id: storageType, icon: '❄️', shortLabel: storageType, label: storageType };

      const pillIcon = document.getElementById('pantry-pill-storage-icon');
      const pillLabel = document.getElementById('pantry-pill-storage-label');
      if (pillIcon) pillIcon.textContent = zoneInfo.icon;
      if (pillLabel) pillLabel.textContent = zoneInfo.shortLabel || zoneInfo.label;

      const allZones = (typeof PANTRY_ZONES !== 'undefined') ? PANTRY_ZONES : [];
      allZones.forEach(s => {
        const btn = document.getElementById(`btn-pantry-storage-${s.id}`);
        if (!btn) return;
        if (s.id === zoneInfo.id) {
          btn.className = "h-14 p-1.5 rounded-xl border border-pastel-sky bg-pastel-sky/20 text-white font-bold text-center text-[10px] shadow-sm flex flex-col items-center justify-center gap-0.5";
        } else {
          btn.className = "h-14 p-1.5 rounded-xl bg-dark-elevated border border-dark-border text-slate-400 text-center text-[10px] flex flex-col items-center justify-center gap-0.5";
        }
      });
      updatePantryDetailSmartExpirationTip();
    }

    function setPantryDetailFormat(formatType) {
      if (state.activePantryDetailItem) state.activePantryDetailItem.format = formatType;
      const fmtInfo = (typeof getPantryFormatMeta === 'function')
        ? getPantryFormatMeta(formatType)
        : { id: formatType, icon: '🌿', shortLabel: formatType, label: formatType };

      const pillIcon = document.getElementById('pantry-pill-format-icon');
      const pillLabel = document.getElementById('pantry-pill-format-label');
      if (pillIcon) pillIcon.textContent = fmtInfo.icon;
      if (pillLabel) pillLabel.textContent = fmtInfo.shortLabel || fmtInfo.label;

      const allFormats = (typeof PANTRY_FORMATS !== 'undefined') ? PANTRY_FORMATS : [];
      allFormats.forEach(f => {
        const btn = document.getElementById(`btn-pantry-format-${f.id}`);
        if (!btn) return;
        if (f.id === fmtInfo.id) {
          btn.className = "h-14 p-1.5 rounded-xl border border-pastel-mint bg-pastel-mint/20 text-white font-bold text-center text-[10px] shadow-sm flex flex-col items-center justify-center gap-0.5";
        } else {
          btn.className = "h-14 p-1.5 rounded-xl bg-dark-elevated border border-dark-border text-slate-400 text-center text-[10px] flex flex-col items-center justify-center gap-0.5";
        }
      });
      updatePantryDetailSmartExpirationTip();
    }

    function setPantryDetailUnit(unitVal) {
      const oldUnit = (state.activePantryDetailItem && state.activePantryDetailItem.unit) || 'items';
      if (state.activePantryDetailItem) state.activePantryDetailItem.unit = unitVal;
      const unitInput = document.getElementById('pantry-detail-unit');
      let mapped = unitVal || 'items';
      if (mapped === 'item' || mapped === 'each' || mapped === 'ea' || mapped === 'count') mapped = 'items';
      if (mapped === 'serving') mapped = 'servings';
      if (unitInput) unitInput.value = mapped;

      const unitDisp = document.getElementById('pantry-detail-unit-display');
      if (unitDisp) unitDisp.textContent = mapped;
      const unitDispPkg = document.getElementById('pantry-detail-unit-display-pkg');
      if (unitDispPkg) unitDispPkg.textContent = mapped;

      // Auto-convert amount proportionally when unit is changed
      const amtInput = document.getElementById('pantry-detail-amount');
      const remInput = document.getElementById('pantry-detail-amount-remaining');
      if (oldUnit !== mapped) {
        const toStd = (v, u) => {
          if (u === 'oz') return v * 28.3495;
          if (u === 'g') return v;
          if (u === 'fl oz') return v * 29.5735;
          if (u === 'ml') return v;
          if (u === 'cup') return v * 240;
          return null;
        };
        const fromStd = (std, u) => {
          if (u === 'oz') return std / 28.3495;
          if (u === 'g') return std;
          if (u === 'fl oz') return std / 29.5735;
          if (u === 'ml') return std;
          if (u === 'cup') return std / 240;
          return null;
        };

        if (amtInput && amtInput.value) {
          const num = parseFloat(amtInput.value);
          if (!isNaN(num) && num > 0) {
            const std = toStd(num, oldUnit);
            if (std != null) {
              const converted = fromStd(std, mapped);
              if (converted != null) {
                amtInput.value = converted >= 10 ? Math.round(converted * 10) / 10 : Math.round(converted * 100) / 100;
                if (state.activePantryDetailItem) state.activePantryDetailItem.amount = parseFloat(amtInput.value);
              }
            }
          }
        }

        if (remInput && remInput.value) {
          const numRem = parseFloat(remInput.value);
          if (!isNaN(numRem) && numRem > 0) {
            const stdRem = toStd(numRem, oldUnit);
            if (stdRem != null) {
              const convertedRem = fromStd(stdRem, mapped);
              if (convertedRem != null) {
                remInput.value = convertedRem >= 10 ? Math.round(convertedRem * 10) / 10 : Math.round(convertedRem * 100) / 100;
                if (state.activePantryDetailItem) state.activePantryDetailItem.amountRemaining = parseFloat(remInput.value);
              }
            }
          }
        }
      }

      const unitBtnMap = {
        'oz': 'btn-punit-oz',
        'g': 'btn-punit-g',
        'fl oz': 'btn-punit-fl-oz',
        'ml': 'btn-punit-ml',
        'items': 'btn-punit-items',
        'servings': 'btn-punit-servings'
      };

      Object.keys(unitBtnMap).forEach(u => {
        const btn = document.getElementById(unitBtnMap[u]);
        if (!btn) return;
        if (u === mapped) {
          btn.className = "py-1.5 px-0.5 rounded-xl border border-pastel-mint bg-pastel-mint/20 text-[11px] text-center text-pastel-mint font-bold transition shadow-sm truncate";
        } else {
          btn.className = "py-1.5 px-0.5 rounded-xl border border-dark-border bg-dark-elevated hover:border-pastel-mint/50 text-[11px] text-center text-slate-300 font-semibold transition truncate";
        }
      });
    }

    function savePantryItemDetail() {
      if (!state.activePantryDetailItem) return;
      const item = state.activePantryDetailItem;
      const nameInput = document.getElementById('pantry-detail-name-input');
      const catSelect = document.getElementById('pantry-detail-category-select');
      const dateExpInput = document.getElementById('pantry-detail-date-exp');
      const useFirstNoteInput = document.getElementById('pantry-detail-use-me-first-note');

      if (nameInput && nameInput.value.trim()) item.name = nameInput.value.trim();
      if (catSelect && catSelect.value) item.category = catSelect.value;
      if (dateExpInput) item.expirationDate = dateExpInput.value || '';
      if (useFirstNoteInput) item.useMeFirstNote = useFirstNoteInput.value.trim();

      item.stockStatus = getPantryStockStatus(item);
      if (item.stockStatus === 'out') {
        item.useMeFirst = false;
      }

      const amtInput = document.getElementById('pantry-detail-amount');
      const unitInput = document.getElementById('pantry-detail-unit');
      if (amtInput) {
        const raw = amtInput.value.trim();
        const val = parseFloat(raw);
        item.amount = (raw !== '' && !isNaN(val) && val > 0) ? val : (item.amount || 1);
      }
      if (unitInput) {
        let uVal = unitInput.value || 'items';
        if (uVal === 'item' || uVal === 'each' || uVal === 'ea' || uVal === 'count') uVal = 'items';
        if (uVal === 'serving') uVal = 'servings';
        item.unit = uVal;
      }

      if (item.isPendingNewPantryItem) {
        delete item.isPendingNewPantryItem;
        const searchInput = document.getElementById('kitchen-food-search-input');
        const suggestionsBox = document.getElementById('kitchen-search-suggestions');
        if (searchInput) searchInput.value = '';
        if (suggestionsBox) suggestionsBox.classList.add('hidden');

        if (state.kitchenSubTab === 'shopping') {
          if (!Array.isArray(state.shoppingList)) state.shoppingList = [];
          state.shoppingList.push({
            id: `shop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            name: item.name,
            quantity: `${item.amount || 1} ${item.unit || 'items'}`,
            category: item.category || 'vegetables',
            checked: false,
            source: item.sourceBadge || 'Kitchen Search'
          });
          saveAppState();
          if (typeof renderShoppingList === 'function') renderShoppingList();
          if (typeof updateShoppingBadges === 'function') updateShoppingBadges();
          closePantryItemDetailModal();
          playChime('bell');
          alertBox(`Added "${item.name}" to your Shopping List!`, "Added to Groceries");
          return;
        }

        if (!Array.isArray(state.pantry)) state.pantry = [];
        state.pantry.push(item);
      }

      saveAppState();
      renderPantry();
      closePantryItemDetailModal();
      playChime('bell');
      alertBox(`Saved "${item.name}" to your pantry.`, "Item Saved");
    }

    function addDetailItemToMealPlan() {
      if (!state.activePantryDetailItem) return;
      ensureMealPlanWeeks();
      const item = state.activePantryDetailItem;
      const nameInput = document.getElementById('pantry-detail-name-input');
      const finalName = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : (item.name || 'Planned Meal');
      const secSelect = document.getElementById('pantry-detail-mealplan-section');
      const section = (secSelect && secSelect.value) ? secSelect.value : 'dinner';
      const week = state.activeMealPlanWeek || 'thisWeek';

      if (!Array.isArray(state.mealPlanWeeks[week][section])) {
        state.mealPlanWeeks[week][section] = [];
      }

      const linkedRecipe = item.recipeId
        ? (state.recipes || []).concat(typeof familyCookbookDatabase !== 'undefined' ? familyCookbookDatabase : []).find(r => r.id === item.recipeId)
        : null;

      const ingredients = (linkedRecipe && Array.isArray(linkedRecipe.ingredients) && linkedRecipe.ingredients.length > 0)
        ? [...linkedRecipe.ingredients]
        : (Array.isArray(item.ingredients) && item.ingredients.length > 0 ? [...item.ingredients] : [finalName]);

      state.mealPlanWeeks[week][section].push({
        id: `mp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: finalName,
        recipeId: item.recipeId || null,
        ingredients,
        kcal: item.nutrition?.kcal ?? item.kcal ?? null,
        serving: item.serving || item.nutrition?.serving || null,
        servingGrams: item.servingGrams || item.nutrition?.servingGrams || null,
        nutrition: item.nutrition || null,
        isLeftovers: (item.category || '').toLowerCase() === 'leftovers'
      });

      if (item.isPendingNewPantryItem) delete item.isPendingNewPantryItem;
      saveAppState();
      renderWeeklyMealPlan();
      collapseKitchenHeaderSearch();
      closePantryItemDetailModal();
      playChime('bell');
      alertBox(`Added "${finalName}" to ${week === 'nextWeek' ? 'Next Week' : 'This Week'} ${getMealSectionLabel(section)}!`, "Added to Meal Plan");
    }

    function addDetailItemToShopping() {
      moveActivePantryDetailToShoppingList();
      collapseKitchenHeaderSearch();
      closePantryItemDetailModal();
    }

    function deletePantryItemFromDetail() {
      if (!state.activePantryDetailItem) return;
      const item = state.activePantryDetailItem;
      deletePantryItem(item.id);
      closePantryItemDetailModal();
    }

    // Manual Instant Whole Food & Recipe Search Bar (Unified Reference Continuity)

    // ==============================================
    // SPELLING ERROR TOLERANCE & FUZZY MATCH ENGINE
    // ==============================================
    function computeLevenshteinDistance(a, b) {
      if (!a || !b) return (a || b || '').length;
      const m = a.length, n = b.length;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(
            dp[i - 1][j] + 1,      // deletion
            dp[i][j - 1] + 1,      // insertion
            dp[i - 1][j - 1] + cost // substitution
          );
          // Damerau transposition (e.g. chikcen -> chicken, tomtao -> tomato) counts as 1 edit
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
          }
        }
      }
      return dp[m][n];
    }

    function normalizeSearchWord(w) {
      let s = (w || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (s.length <= 3) return s;
      if (s.endsWith('ies') && s.length > 4) return s.slice(0, -3) + 'y';
      if (s.endsWith('oes') && s.length > 4) return s.slice(0, -2);
      if (/(ches|shes|xes|zes)$/.test(s) && s.length > 4) return s.slice(0, -2);
      if (s.endsWith('s') && !s.endsWith('ss')) return s.slice(0, -1);
      return s;
    }

    function scoreFoodSearchMatch(query, targetName) {
      if (!query || !targetName) return 0;
      const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
      const t = targetName.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!q || !t) return 0;

      // 1. Exact, normalized exact, or prefix matches get highest priority
      if (t === q) return 1000;
      const qTokens = q.split(/\s+/).filter(tok => tok.length > 0);
      const tTokensRaw = t.split(/[\s,()\/-]+/).filter(tok => tok.length > 0);
      const qNormStr = qTokens.map(normalizeSearchWord).join(' ');
      const tNormStr = tTokensRaw.map(normalizeSearchWord).join(' ');
      if (qNormStr && tNormStr === qNormStr) return 950;
      if (t.startsWith(q)) return 850 - (t.length - q.length);

      // Word-boundary prefix match (e.g. "pea" matches "Green Peas", ahead of mid-word matches)
      if (tTokensRaw.some(tok => tok.startsWith(q) || normalizeSearchWord(tok) === qNormStr)) {
        return 720 - (t.length - q.length);
      }

      // Multi-character substring match inside phrase (avoid short 2-3 char substrings like "ham" in "graham")
      if (q.length >= 4 && t.includes(q)) return 600 - (t.length - q.length);

      // 2. Multi-token queries: ALL query tokens must match or closely match target tokens
      let matchedTokens = 0;
      let tokenScore = 0;
      for (const qtRaw of qTokens) {
        const qt = normalizeSearchWord(qtRaw);
        if (!qt) continue;
        let bestTokenScore = 0;
        for (const ttRaw of tTokensRaw) {
          const tt = normalizeSearchWord(ttRaw);
          if (!tt) continue;
          if (tt === qt || ttRaw === qtRaw) {
            bestTokenScore = Math.max(bestTokenScore, 100);
          } else if (tt.startsWith(qt) || ttRaw.startsWith(qtRaw)) {
            bestTokenScore = Math.max(bestTokenScore, 80);
          } else if (qt.length >= 4 && tt.includes(qt)) {
            bestTokenScore = Math.max(bestTokenScore, 45);
          } else if (qt.length >= 4 && tt.length >= 3) {
            const maxLen = Math.max(qt.length, tt.length);
            const lenDiff = Math.abs(qt.length - tt.length);
            const dist = computeLevenshteinDistance(qt, tt);
            const sim = 1 - (dist / maxLen);

            if (qt.length <= 5) {
              // Strict guard on short 4-5 letter words: max 1 edit, same start or end, high similarity
              if (dist <= 1 && lenDiff <= 1 && sim >= 0.75 && (qt[0] === tt[0] || qt[qt.length - 1] === tt[tt.length - 1])) {
                bestTokenScore = Math.max(bestTokenScore, 55);
              }
            } else if (qt.length <= 8) {
              if (dist <= 2 && lenDiff <= 2 && sim >= 0.70) {
                bestTokenScore = Math.max(bestTokenScore, 55 - dist * 10);
              }
            } else {
              const maxD = qt.length >= 11 ? 3 : 2;
              if (dist <= maxD && lenDiff <= 3 && sim >= 0.72) {
                bestTokenScore = Math.max(bestTokenScore, 55 - dist * 8);
              }
            }
          }
        }
        if (bestTokenScore > 0) {
          matchedTokens++;
          tokenScore += bestTokenScore;
        }
      }

      if (matchedTokens === qTokens.length && matchedTokens > 0) {
        return 400 + tokenScore - Math.min(120, t.length);
      }

      // 3. Fused / multi-word typo words (e.g. "tikimasala" -> "chicken tikka masala")
      if (qTokens.length === 1 && q.length >= 5) {
        const qSquashed = q.replace(/[^a-z0-9]/g, '');
        for (let span = 2; span <= Math.min(3, tTokensRaw.length); span++) {
          for (let i = 0; i <= tTokensRaw.length - span; i++) {
            const sub = tTokensRaw.slice(i, i + span).join('').replace(/[^a-z0-9]/g, '');
            if (!sub || sub.length < 5) continue;
            if (sub === qSquashed) return 350;
            if (sub.startsWith(qSquashed)) return 300;
            const dist = computeLevenshteinDistance(qSquashed, sub);
            const maxLen = Math.max(qSquashed.length, sub.length);
            const maxD = qSquashed.length > 8 ? 2 : 1;
            if (dist <= maxD && (1 - dist / maxLen) >= 0.75) {
              return 250 - dist * 20;
            }
          }
        }
      }

      return 0;
    }

    function isFuzzyFoodMatch(query, targetName) {
      return scoreFoodSearchMatch(query, targetName) > 0;
    }

    function searchWholeFoodsForPantry(query) {
      const box = document.getElementById('kitchen-search-suggestions');
      if (!box) return;
      const q = (query || '').trim();
      const qLower = q.toLowerCase();
      const isMealPlanTarget = state.kitchenSearchTarget && state.kitchenSearchTarget.mode === 'mealplan';
      if (!qLower && !isMealPlanTarget) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      // 1. Personal Scanned & Verified Database (barcode DB, custom foods, verified pantry items)
      let personalBarcodeItems = [];
      try {
        const barcodeDb = (typeof getCustomBarcodeDb === 'function')
          ? getCustomBarcodeDb()
          : JSON.parse(localStorage.getItem('focusflow_custom_barcode_db') || '{}');
        personalBarcodeItems = Object.values(barcodeDb || {}).map(b => ({
          ...b,
          type: 'food',
          source: 'My Verified DB',
          isVerified: true
        }));
      } catch (e) {}

      let customFoods = [];
      try {
        const savedCustom = localStorage.getItem('focusflow_custom_foods');
        if (savedCustom) {
          customFoods = JSON.parse(savedCustom).map(f => ({
            ...f,
            type: 'food',
            source: f.source || 'My Saved Foods',
            isVerified: Boolean(f.isVerified)
          }));
        }
      } catch (e) {}

      const verifiedPantryItems = (Array.isArray(state.pantry) ? state.pantry : [])
        .filter(p => p && (p.isVerified || p.barcode))
        .map(p => ({
          ...p,
          kcal: p.nutrition?.kcal ?? p.kcal ?? 0,
          protein: p.nutrition?.protein ?? p.protein ?? 0,
          carbs: p.nutrition?.carbs ?? p.carbs ?? 0,
          fat: p.nutrition?.fat ?? p.fat ?? 0,
          type: p.category === 'leftovers' ? 'leftover' : 'food',
          source: 'My Verified DB',
          isVerified: true
        }));

      // 2. My Recipes (state.recipes) & Family Cookbooks
      const myRecipes = (Array.isArray(state.recipes) ? state.recipes : []).map(r => {
        const built = (typeof buildRecipeUnifiedNutrition === 'function') ? buildRecipeUnifiedNutrition(r) : null;
        const bNut = built?.nutrition || r.nutrition || null;
        return {
          ...r,
          recipeId: r.id,
          name: r.title || r.name || 'Custom Recipe',
          type: 'recipe',
          category: 'leftovers',
          source: 'My Recipes',
          kcal: bNut?.kcal ?? r.kcal ?? 0,
          protein: bNut?.protein ?? r.protein ?? 0,
          carbs: bNut?.carbs ?? r.carbs ?? 0,
          fat: bNut?.fat ?? r.fat ?? 0,
          fiber: bNut?.fiber ?? 0,
          sugar: bNut?.sugar ?? 0,
          satFat: bNut?.satFat ?? 0,
          sodium: bNut?.sodium ?? 0,
          micros: bNut?.micros || {},
          serving: built?.serving || '1 serving',
          servingGrams: built?.servingGrams || 250,
          nutrition: bNut,
          isVerified: Boolean(bNut?.isVerified || r.isVerified)
        };
      });

      const cookbookRecipes = (typeof familyCookbookDatabase !== 'undefined' && Array.isArray(familyCookbookDatabase))
        ? familyCookbookDatabase.map(r => {
            const built = (typeof buildRecipeUnifiedNutrition === 'function') ? buildRecipeUnifiedNutrition(r) : null;
            const bNut = built?.nutrition || r.nutrition || null;
            return {
              ...r,
              recipeId: r.id,
              name: r.title || r.name || 'Recipe',
              type: 'recipe',
              category: 'leftovers',
              source: r.origin === 'family' ? 'Heirloom Cookbook' : 'Recipe Codex',
              kcal: bNut?.kcal ?? r.kcal ?? 0,
              protein: bNut?.protein ?? r.protein ?? 0,
              carbs: bNut?.carbs ?? r.carbs ?? 0,
              fat: bNut?.fat ?? r.fat ?? 0,
              fiber: bNut?.fiber ?? 0,
              sugar: bNut?.sugar ?? 0,
              satFat: bNut?.satFat ?? 0,
              sodium: bNut?.sodium ?? 0,
              micros: bNut?.micros || {},
              serving: built?.serving || r.serving || '1 serving',
              servingGrams: built?.servingGrams || r.servingGrams || 250,
              nutrition: bNut,
              isVerified: Boolean(bNut?.isVerified || r.isVerified)
            };
          })
        : [];

      // 3. USDA Common Whole Foods Database & Branded Groceries
      const usdaFoods = (typeof commonFoodsDatabase !== 'undefined' && Array.isArray(commonFoodsDatabase))
        ? commonFoodsDatabase.map(u => ({ ...u, type: 'food', source: 'USDA', isVerified: true }))
        : [];
      const brandedFoods = (typeof brandedGroceriesDatabase !== 'undefined' && Array.isArray(brandedGroceriesDatabase))
        ? brandedGroceriesDatabase
        : [];

      const allDatabaseCandidates = [
        ...personalBarcodeItems,
        ...customFoods,
        ...verifiedPantryItems,
        ...myRecipes,
        ...usdaFoods,
        ...cookbookRecipes,
        ...brandedFoods
      ];

      // Score and rank all matches (prefer personal verified > My Recipes > USDA > Cookbook on duplicate names)
      const seenKeys = new Set();
      let scoredMatches = [];
      for (const item of allDatabaseCandidates) {
        const name = (item.name || item.title || '').trim();
        if (!name) continue;
        const dedupKey = `${name.toLowerCase()}|${item.type === 'recipe' ? 'recipe' : 'food'}`;
        if (seenKeys.has(dedupKey)) continue;

        let score = 0;
        if (!qLower) {
          score = item.type === 'recipe' ? 400 : (item.source === 'My Verified DB' ? 300 : 120);
        } else {
          score = scoreFoodSearchMatch(qLower, name);
          if (item.brand) {
            score = Math.max(score, scoreFoodSearchMatch(qLower, `${item.brand} ${name}`));
          }
        }
        if (score > 0) {
          seenKeys.add(dedupKey);
          scoredMatches.push({ item, score });
        }
      }

      scoredMatches.sort((a, b) => b.score - a.score);

      // Trim weak fuzzy noise when strong exact/prefix matches exist
      if (scoredMatches.length > 0 && scoredMatches[0].score >= 700) {
        scoredMatches = scoredMatches.filter(s => s.score >= 350);
      }

      const topGeneral = scoredMatches.slice(0, 8).map(s => s.item);
      const priorityExtras = scoredMatches
        .filter(s => (s.item.source === 'USDA' || s.item.source === 'My Verified DB' || s.item.source === 'My Recipes') && !topGeneral.includes(s.item))
        .slice(0, 4)
        .map(s => s.item);
      const matches = [...topGeneral, ...priorityExtras].slice(0, 12);

      box.innerHTML = '';
      state._activeSearchResults = matches;
      state._currentKitchenSearchQuery = q;

      // If matches exist, render them
      if (matches.length > 0) {
        matches.forEach((m, idx) => {
          const srv = m.serving || m.nutrition?.serving || '1 serving';
          const srvG = m.servingGrams || m.nutrition?.servingGrams || 100;
          const badgeIcon = m.isVerified
            ? ((typeof renderVerifiedShieldIcon === 'function') ? renderVerifiedShieldIcon() : '✓')
            : ((typeof renderEstimatedTildeIcon === 'function') ? renderEstimatedTildeIcon() : '~');
          const sourceTag = m.source || (m.type === 'recipe' ? 'Recipe' : 'USDA');
          const authorTag = m.author ? `<span class="text-[9.5px] text-pastel-sky font-normal italic truncate max-w-[120px]">by ${m.author}</span>` : '';
          const targetSectionLabel = getMealSectionLabel(state.kitchenSearchTarget?.section || 'dinner');
          const plusOnclick = isMealPlanTarget
            ? `event.stopPropagation(); addSearchMatchToMealPlan(${idx});`
            : `event.stopPropagation(); openVerifyFoodModalBeforeAdding(${idx});`;
          const plusTitle = isMealPlanTarget
            ? `Add directly to ${targetSectionLabel}`
            : `Open item popup and add`;
          const row = document.createElement('div');
          row.className = "p-2 rounded-xl bg-dark-base hover:bg-slate-700 flex items-center justify-between text-xs transition gap-2 group cursor-pointer";
          row.onclick = () => openVerifyFoodModalBeforeAdding(idx);

          row.innerHTML = `
            <div class="min-w-0 pr-2 flex-1" title="Tap row to inspect nutrition &amp; choose destination">
              <div class="flex items-center gap-1.5 flex-wrap">
                ${badgeIcon}
                <span class="font-bold text-white group-hover:text-pastel-mint transition truncate">${m.name}</span>
                ${authorTag}
                <span class="text-[9px] px-1.5 py-0.2 rounded bg-dark-elevated text-slate-400 font-mono">${sourceTag}</span>
              </div>
              <span class="text-[10px] text-slate-400 font-mono block mt-0.5">1 serving = ${srv} (${srvG} g) • <span class="text-pastel-lavender font-bold">${m.kcal} kcal</span> • <span class="text-pastel-coral">P:${m.protein}g</span> <span class="text-pastel-mint">C:${m.carbs}g</span> <span class="text-pastel-butter">F:${m.fat}g</span></span>
            </div>
            <button type="button" onclick="${plusOnclick}" class="w-7 h-7 rounded-lg bg-pastel-mint hover:bg-emerald-300 text-dark-base font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm transition active:scale-95" title="${plusTitle}">
              +
            </button>
          `;
          box.appendChild(row);
        });
      } else {
        const noMatchNotice = document.createElement('div');
        noMatchNotice.className = "p-2 text-xs text-slate-400";
        noMatchNotice.innerHTML = `<span>No exact match found for "<strong class="text-white">${q}</strong>". Choose an option below:</span>`;
        box.appendChild(noMatchNotice);
      }

      // ALWAYS-AVAILABLE CREATION & AI ESTIMATION BAR (ALWAYS VISIBLE AT BOTTOM)
      const footerActions = document.createElement('div');
      footerActions.className = "pt-2 mt-1 border-t border-dark-border/80 flex flex-col sm:flex-row gap-1.5";
      footerActions.innerHTML = `
        <button type="button" onclick="openCreateChoiceModal('${q.replace(/'/g, "\\'")}')" class="flex-1 py-1.5 px-3 rounded-xl bg-pastel-mint/15 hover:bg-pastel-mint/25 border border-pastel-mint/40 text-pastel-mint font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95" title="Create a custom food or a new recipe">
          <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
          <span>Create &amp; Save (Food or Recipe)</span>
        </button>
        <button type="button" onclick="openAiDishEstimatorModal('${q.replace(/'/g, "\\'")}')" class="flex-1 py-1.5 px-3 rounded-xl bg-gradient-to-r from-pastel-lavender/20 to-pastel-mint/20 hover:opacity-90 border border-pastel-lavender/40 text-pastel-lavender font-bold text-xs flex items-center justify-center gap-1.5 transition active:scale-95" title="Estimate a restaurant meal or leftover dish using photo, origin, and ingredients">
          <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
          <span>Estimate Dish with AI</span>
        </button>
      `;
      box.appendChild(footerActions);

      if (window.lucide) lucide.createIcons();
      box.classList.remove('hidden');
    }


    function addFoodMatchToPantry(m) {
      const cleanName = m.name.replace(/\s*\([0-9]+[^)]*\)/g, '').trim();
      let cat = m.category || 'produce';
      if (m.type === 'recipe') cat = 'leftovers';
      else if (/chicken|beef|meat|egg|salmon|fish|protein|yogurt|milk|cheese|tofu/i.test(cleanName)) cat = 'protein';
      else if (/rice|oat|quinoa|bread|pasta|cereal|flour|pancake/i.test(cleanName)) cat = 'grains';
      else if (/oil|sauce|dressing|condiment|nut|seed/i.test(cleanName)) cat = 'condiments';

      const serving = m.serving || m.nutrition?.serving || '1 serving';
      const servingGrams = m.servingGrams || m.nutrition?.servingGrams || 100;
      const verifiedNutrients = m.verifiedNutrients || m.nutrition?.verifiedNutrients || (m.isVerified ? { kcal: true, protein: true, carbs: true, fat: true, fiber: true, sodium: true } : {});
      const micros = m.micros || m.nutrition?.micros || ((typeof estimateMicronutrientsForFood === 'function')
        ? estimateMicronutrientsForFood(cat, m.kcal, m.protein, m.carbs, m.fat, cleanName, servingGrams)
        : {});

      state.pantry.push({
        id: `p-${Date.now()}`,
        name: cleanName,
        recipeId: m.recipeId || null,
        category: cat,
        storage: m.storage || (cat === 'protein' || cat === 'produce' || cat === 'leftovers' ? 'fridge' : 'shelf'),
        amount: 1,
        unit: m.type === 'recipe' ? 'servings' : 'items',
        serving,
        servingGrams,
        dateAdded: new Date().toISOString().split('T')[0],
        kcal: m.kcal,
        protein: m.protein,
        carbs: m.carbs,
        fat: m.fat,
        fiber: m.fiber || 0,
        sugar: m.sugar || 0,
        satFat: m.satFat || 0,
        sodium: m.sodium || 0,
        water: m.water || 0,
        verifiedNutrients,
        isVerified: Boolean(m.isVerified),
        sourceBadge: m.isVerified ? '✓ Verified Reference' : '~ Recipe / USDA Estimate',
        nutrition: m.nutrition || {
          kcal: m.kcal,
          protein: m.protein,
          carbs: m.carbs,
          fat: m.fat,
          fiber: m.fiber || 0,
          sugar: m.sugar || 0,
          satFat: m.satFat || 0,
          sodium: m.sodium || 0,
          water: m.water || 0,
          serving,
          servingGrams,
          verifiedNutrients,
          micros
        }
      });

      saveAppState();
      renderPantry();
      playChime('bell');
      const box = document.getElementById('kitchen-search-suggestions');
      const input = document.getElementById('kitchen-food-search-input');
      if (box) box.classList.add('hidden');
      if (input) input.value = '';
      alertBox(`Added "${cleanName}" (1 serving = ${serving}, ${servingGrams} g) to your kitchen with complete nutritional continuity!`, "Pantry Updated");
    }

    function addCustomPantryItemFromSearch(name) {
      state.pantry.push({
        id: `p-${Date.now()}`,
        name: name.trim(),
        category: 'produce',
        storage: 'fridge',
        dateAdded: new Date().toISOString().split('T')[0]
      });
      saveAppState();
      renderPantry();
      playChime('bell');
      const box = document.getElementById('kitchen-search-suggestions');
      const input = document.getElementById('kitchen-food-search-input');
      if (box) box.classList.add('hidden');
      if (input) input.value = '';
      alertBox(`Added "${name}" to your pantry!`, "Pantry Updated");
    }

    function openAddPantryItemModal() { document.getElementById('pantry-item-modal').classList.remove('hidden'); }
    function closeAddPantryItemModal() { document.getElementById('pantry-item-modal').classList.add('hidden'); }
    function saveManualPantryItem() {
      const nameInput = document.getElementById('pantry-name-input');
      const catInput = document.getElementById('pantry-category-input');
      if (!nameInput) return;
      const name = nameInput.value.trim();
      const category = catInput ? catInput.value : 'produce';
      if (!name) return;

      const storage = (category === 'protein' || category === 'produce') ? 'fridge' : 'shelf';
      if (!Array.isArray(state.pantry)) state.pantry = [];
      state.pantry.push({
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name,
        category,
        storage,
        amount: 1,
        unit: 'item',
        dateAdded: new Date().toISOString().split('T')[0]
      });

      nameInput.value = '';
      saveAppState();
      closeAddPantryItemModal();
      renderPantry();
      playChime('bell');
      alertBox(`Added "${name}" to your pantry!`, "Pantry Updated");
    }

    function deletePantryItem(id) {
      state.pantry = (state.pantry || []).filter(p => p.id !== id);
      saveAppState();
      renderPantry();
    }

    function clearDemoPantryItems() {
      if (confirm("Clear all items from your pantry to start fresh with your real groceries?")) {
        state.pantry = [];
        saveAppState();
        renderPantry();
        playChime('bell');
        alertBox("Pantry cleared! Ready to add your real groceries.", "Pantry Clean Slate");
      }
    }

    function handlePantryPhotoUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      const loading = document.getElementById('pantry-vision-loading');
      if (loading) loading.classList.remove('hidden');

      setTimeout(() => {
        if (loading) loading.classList.add('hidden');
        state.pantry.push(
          { id: `p-${Date.now()}-1`, name: 'Scanned Bell Peppers', category: 'produce' },
          { id: `p-${Date.now()}-2`, name: 'Scanned Tofu Block', category: 'protein' },
          { id: `p-${Date.now()}-3`, name: 'Scanned Sriracha Sauce', category: 'condiments' }
        );
        renderPantry();
        playChime('bell');
        alertBox("Identified 3 new kitchen ingredients via photo.", "Pantry Updated");
      }, 1500);
    }





    
    // ==============================================
    // SEARCH DUAL-ACTION: QUICK ADD & VERIFICATION MODAL
    // ==============================================
    function quickAddSearchResultItem(matchIdx) {
      const list = state._activeSearchResults || [];
      const m = list[matchIdx];
      if (!m) return;

      const curSub = state.kitchenSubTab || 'pantry';
      if (curSub === 'shopping') {
        if (!Array.isArray(state.shoppingList)) state.shoppingList = [];
        state.shoppingList.push({
          id: `shop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: m.name,
          quantity: '1',
          category: m.category || 'produce',
          checked: false,
          source: 'Kitchen Search'
        });
        saveAppState();
        if (typeof renderShoppingList === 'function') renderShoppingList();
        updateShoppingBadges();
        playChime('bell');
        alertBox(`Added "${m.name}" to your Shopping List!`, "Added to Groceries");
      } else {
        addFoodMatchToPantry(m);
      }
      collapseKitchenHeaderSearch();
    }

    function setVerifyItemFormat(formatType) {
      const formatInput = document.getElementById('verify-item-format-input');
      if (formatInput) formatInput.value = formatType;
      const formats = ['fresh', 'canned', 'frozen', 'dried', 'cooked'];
      formats.forEach(f => {
        const btn = document.getElementById(`btn-vformat-${f}`);
        if (!btn) return;
        if (f === formatType) {
          btn.className = "p-1.5 rounded-xl border-2 border-pastel-mint bg-pastel-mint/15 text-white font-bold text-center text-[10px] shadow-sm";
        } else {
          btn.className = "p-1.5 rounded-xl bg-dark-base border border-dark-border text-slate-400 text-center text-[10px]";
        }
      });

      // Intelligent storage zone coupling
      if (formatType === 'frozen') {
        setVerifyItemStorage('freezer');
      } else if (formatType === 'canned' || formatType === 'dried') {
        const curStorage = (document.getElementById('verify-item-storage-select') || {}).value || '';
        if (curStorage === 'freezer' || curStorage === 'fridge-crisper' || curStorage === 'fridge-main') {
          setVerifyItemStorage('pantry');
        }
      }
      updateVerifySmartExpirationTip(true);
    }

    function setVerifyItemStorage(storageZone) {
      const storageInput = document.getElementById('verify-item-storage-select');
      if (storageInput) storageInput.value = storageZone;
      const zones = ['fridge-crisper', 'fridge-main', 'fridge-door', 'freezer', 'counter', 'cupboard', 'pantry', 'spices'];
      zones.forEach(z => {
        const btn = document.getElementById(`btn-vstorage-${z}`);
        if (!btn) return;
        if (z === storageZone) {
          btn.className = "p-1.5 rounded-xl border-2 border-pastel-mint bg-pastel-mint/15 text-white font-bold text-center text-[10px] shadow-sm";
        } else {
          btn.className = "p-1.5 rounded-xl bg-dark-base border border-dark-border text-slate-400 text-center text-[10px]";
        }
      });
      updateVerifySmartExpirationTip(true);
    }

    function setVerifyItemUnit(unit) {
      let mapped = unit || 'items';
      if (mapped === 'item' || mapped === 'each' || mapped === 'ea' || mapped === 'count') mapped = 'items';
      if (mapped === 'serving') mapped = 'servings';

      const select = document.getElementById('pantry-category-input');
      if (select) select.value = mapped;

      const d = document.getElementById('verify-item-unit-display');
      if (d) d.textContent = mapped;
      const dp = document.getElementById('verify-item-unit-display-pkg');
      if (dp) dp.textContent = mapped;

      const unitBtnMap = {
        'oz': 'btn-vunit-oz',
        'g': 'btn-vunit-g',
        'fl oz': 'btn-vunit-fl-oz',
        'ml': 'btn-vunit-ml',
        'items': 'btn-vunit-items',
        'servings': 'btn-vunit-servings'
      };

      Object.keys(unitBtnMap).forEach(u => {
        const btn = document.getElementById(unitBtnMap[u]);
        if (!btn) return;
        if (u === mapped) {
          btn.className = "py-1.5 px-0.5 rounded-xl border border-pastel-mint bg-pastel-mint/20 text-[11px] text-center text-pastel-mint font-bold transition shadow-sm truncate";
        } else {
          btn.className = "py-1.5 px-0.5 rounded-xl border border-dark-border bg-dark-elevated hover:border-pastel-mint/50 text-[11px] text-center text-slate-300 font-semibold transition truncate";
        }
      });

      updateVerifyItemDynamicNutrients();
    }

    function updateVerifySmartExpirationTip(forceSet = false) {
      const m = state._pendingVerifyItem;
      const nameInput = document.getElementById('pantry-name-input');
      const catSelect = document.getElementById('verify-item-category-select');
      const storageInput = document.getElementById('verify-item-storage-select');
      const formatInput = document.getElementById('verify-item-format-input');
      const name = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : (m ? m.name : '');
      const cat = catSelect ? catSelect.value : ((m && m.category) ? m.category : 'produce');
      const storage = storageInput ? storageInput.value : 'fridge-main';
      const format = formatInput ? formatInput.value : 'fresh';

      const est = calculateSmartExpiration(name, cat, storage, format);
      const pill = document.getElementById('verify-expiration-estimate-pill');
      if (pill) {
        pill.textContent = `Est: ${est.label}`;
      }
      const expInput = document.getElementById('verify-item-expiration-date');
      if (expInput && (forceSet || !expInput.value || expInput.dataset.autoSet === '1')) {
        const d = new Date();
        d.setDate(d.getDate() + est.days);
        expInput.value = d.toISOString().split('T')[0];
        expInput.dataset.autoSet = '1';
      }
      return est;
    }

    function updateVerifyItemDynamicNutrients() {
      const m = state._pendingVerifyItem;
      if (!m) return;
      const amtInput = document.getElementById('verify-item-amount-input');
      const unitSelect = document.getElementById('pantry-category-input');
      const srvLabel = document.getElementById('verify-item-serving-label');
      const kcalEl = document.getElementById('verify-item-kcal');
      const protEl = document.getElementById('verify-item-protein');
      const carbsEl = document.getElementById('verify-item-carbs');
      const fatEl = document.getElementById('verify-item-fat');

      const srvG = m.servingGrams || m.nutrition?.servingGrams || 100;
      const baseKcal = (m.kcal != null) ? m.kcal : (m.nutrition?.kcal || 0);
      const baseProt = (m.protein != null) ? m.protein : (m.nutrition?.protein || 0);
      const baseCarbs = (m.carbs != null) ? m.carbs : (m.nutrition?.carbs || 0);
      const baseFat = (m.fat != null) ? m.fat : (m.nutrition?.fat || 0);

      const amtVal = amtInput ? parseFloat(amtInput.value) : 1;
      const numAmt = (!isNaN(amtVal) && amtVal > 0) ? amtVal : 1;
      const unitVal = unitSelect ? unitSelect.value : 'items';

      // Compute nutrient multiplier
      let multiplier = 1.0;
      if (unitVal === 'servings') {
        multiplier = numAmt;
      } else if (unitVal === 'g') {
        multiplier = numAmt / (srvG || 100);
      } else if (unitVal === 'oz') {
        multiplier = (numAmt * 28.3495) / (srvG || 100);
      } else if (unitVal === 'lb') {
        multiplier = (numAmt * 453.592) / (srvG || 100);
      } else if (unitVal === 'ml') {
        multiplier = numAmt / (srvG || 100);
      } else if (unitVal === 'fl oz') {
        multiplier = (numAmt * 29.5735) / (srvG || 100);
      } else {
        // Items / cans / bottles / packs
        multiplier = numAmt;
      }

      if (srvLabel) {
        if (Math.abs(multiplier - 1.0) < 0.05) {
          srvLabel.textContent = "1 Serving Reference:";
        } else {
          srvLabel.textContent = `Total Package (${numAmt} ${unitVal}):`;
        }
      }

      if (kcalEl) kcalEl.textContent = Math.round(baseKcal * multiplier);
      if (protEl) protEl.textContent = `${Math.round(baseProt * multiplier * 10) / 10}g`;
      if (carbsEl) carbsEl.textContent = `${Math.round(baseCarbs * multiplier * 10) / 10}g`;
      if (fatEl) fatEl.textContent = `${Math.round(baseFat * multiplier * 10) / 10}g`;
    }

    function openVerifyFoodModalBeforeAdding(matchIdxOrItem) {
      let m = null;
      if (typeof matchIdxOrItem === 'number') {
        const list = state._activeSearchResults || [];
        m = list[matchIdxOrItem];
      } else if (matchIdxOrItem && typeof matchIdxOrItem === 'object') {
        m = matchIdxOrItem;
      }
      if (!m) return;

      const srv = m.serving || m.nutrition?.serving || '1 serving';
      const srvG = m.servingGrams || m.nutrition?.servingGrams || 100;
      const itemName = m.name || m.title || 'New Item';
      let normCat = (m.category || 'vegetables').toLowerCase();
      if (normCat === 'produce') {
        normCat = /apple|banana|berry|berries|orange|lemon|lime|avocado|grape|melon|peach|pear|mango|pineapple|kiwi|plum|cherry|fruit/i.test(itemName) ? 'fruits' : 'vegetables';
      } else if (normCat === 'condiments') {
        normCat = 'spices';
      } else if (normCat === 'pantry_staples') {
        normCat = 'baking';
      }

      let normStorage = (m.storage || 'fridge-main').toLowerCase();
      if (normStorage === 'fridge') normStorage = 'fridge-main';
      else if (normStorage === 'shelf') normStorage = 'pantry';
      else if (normStorage === 'frozen') normStorage = 'freezer';

      const newItem = {
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: itemName,
        brand: m.brand || '',
        recipeId: m.recipeId || (m.type === 'recipe' ? m.id : null) || null,
        category: normCat,
        storage: normStorage,
        format: m.format || (typeof inferFoodFormat === 'function' ? inferFoodFormat(itemName, normStorage, normCat) : 'fresh'),
        stockStatus: m.stockStatus || 'have',
        useMeFirst: Boolean(m.useMeFirst),
        useMeFirstNote: m.useMeFirstNote || '',
        amount: m.amount || 1,
        unit: m.unit || (m.type === 'recipe' ? 'servings' : 'items'),
        serving: srv,
        servingGrams: srvG,
        isVerified: Boolean(m.isVerified),
        sourceBadge: m.source || (m.isVerified ? '✓ Verified Reference' : ''),
        nutrition: m.nutrition ? JSON.parse(JSON.stringify(m.nutrition)) : {
          kcal: m.kcal || 0,
          protein: m.protein || 0,
          carbs: m.carbs || 0,
          fat: m.fat || 0,
          fiber: m.fiber || 0,
          sugar: m.sugar || 0,
          satFat: m.satFat || 0,
          sodium: m.sodium || 0,
          water: m.water || 0,
          serving: srv,
          servingGrams: srvG,
          micros: m.micros ? JSON.parse(JSON.stringify(m.micros)) : {}
        },
        isPendingNewPantryItem: true
      };
      openPantryItemDetailModal(newItem);
    }

    function _legacyOpenVerifyFoodModalBeforeAdding(matchIdxOrItem) {
      let m = null;
      if (typeof matchIdxOrItem === 'number') {
        const list = state._activeSearchResults || [];
        m = list[matchIdxOrItem];
      } else if (matchIdxOrItem && typeof matchIdxOrItem === 'object') {
        m = matchIdxOrItem;
      }
      if (!m) return;

      state._pendingVerifyItem = JSON.parse(JSON.stringify(m));

      const modal = document.getElementById('pantry-item-modal');
      const titleEl = document.getElementById('verify-item-title');
      const nameInput = document.getElementById('pantry-name-input');
      const catSelect = document.getElementById('verify-item-category-select');
      const badgeEl = document.getElementById('verify-item-badge');
      const sourceEl = document.getElementById('verify-item-source-tag');
      const srvEl = document.getElementById('verify-item-serving-info');
      const kcalEl = document.getElementById('verify-item-kcal');
      const protEl = document.getElementById('verify-item-protein');
      const carbsEl = document.getElementById('verify-item-carbs');
      const fatEl = document.getElementById('verify-item-fat');
      const amtInput = document.getElementById('verify-item-amount-input');
      const dateAddedInput = document.getElementById('verify-item-date-added');
      const iconEl = document.getElementById('verify-item-icon');

      const srv = m.serving || m.nutrition?.serving || '1 serving';
      const srvG = m.servingGrams || m.nutrition?.servingGrams || 100;

      if (titleEl) titleEl.textContent = m.name;
      if (nameInput) nameInput.value = m.name;
      if (catSelect) catSelect.value = m.category || 'vegetables';

      if (badgeEl) {
        badgeEl.textContent = m.isVerified ? "✓ Verified Reference" : "~ Clinical / Recipe Estimate";
        badgeEl.className = m.isVerified
          ? "px-2 py-0.5 rounded-full text-[10px] font-bold bg-pastel-mint/20 text-pastel-mint border border-pastel-mint/30"
          : "px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/40 text-amber-300 border border-amber-400/30";
      }
      if (sourceEl) sourceEl.textContent = m.source || (m.type === 'recipe' ? 'Recipe Codex' : 'USDA FoodData');
      if (srvEl) srvEl.textContent = `1 serving = ${srv} (${srvG}g)`;
      if (kcalEl) kcalEl.textContent = m.kcal || 0;
      if (protEl) protEl.textContent = `${m.protein || 0}g`;
      if (carbsEl) carbsEl.textContent = `${m.carbs || 0}g`;
      if (fatEl) fatEl.textContent = `${m.fat || 0}g`;
      if (amtInput) amtInput.value = m.amount != null ? m.amount : '1';
      if (dateAddedInput) dateAddedInput.value = new Date().toISOString().split('T')[0];

      if (iconEl) {
        let cat = m.category || 'produce';
        if (cat === 'protein') iconEl.textContent = '🥩';
        else if (cat === 'dairy') iconEl.textContent = '🥛';
        else if (cat === 'grains') iconEl.textContent = '🌾';
        else if (cat === 'fruits') iconEl.textContent = '🍎';
        else if (cat === 'canned') iconEl.textContent = '🥫';
        else iconEl.textContent = '🥗';
      }

      setVerifyItemUnit(m.unit || (m.type === 'recipe' ? 'servings' : 'items'));

      // Format initialization
      const initFormat = m.format || (typeof inferFoodFormat === 'function' ? inferFoodFormat(m.name, m.storage || '', m.category || '') : 'fresh');
      setVerifyItemFormat(initFormat);

      // Storage zone initialization
      let initStorage = m.storage || 'fridge-main';
      if (!m.storage) {
        let cat = m.category || 'produce';
        if (cat === 'protein' || cat === 'produce' || cat === 'dairy') initStorage = 'fridge-main';
        else initStorage = 'pantry';
      }
      setVerifyItemStorage(initStorage);

      // Adapt view if triggered from shopping list
      const curSub = state.kitchenSubTab || 'pantry';
      const storageRow = document.getElementById('verify-storage-row');
      const expRow = document.getElementById('verify-expiration-row');
      if (curSub === 'shopping') {
        if (storageRow) storageRow.classList.add('hidden');
        if (expRow) expRow.classList.add('hidden');
      } else {
        if (storageRow) storageRow.classList.remove('hidden');
        if (expRow) expRow.classList.remove('hidden');
      }

      const expInput = document.getElementById('verify-item-expiration-date');
      if (expInput) expInput.dataset.autoSet = '1';
      updateVerifySmartExpirationTip(true);
      updateVerifyItemDynamicNutrients();

      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function commitVerifiedItemToKitchen() {
      const m = state._pendingVerifyItem;
      const nameInput = document.getElementById('pantry-name-input');
      const amtInput = document.getElementById('verify-item-amount-input');
      const amtRemInput = document.getElementById('verify-item-amount-remaining-input');
      const unitSelect = document.getElementById('pantry-category-input');
      const storageSelect = document.getElementById('verify-item-storage-select');
      const curSub = state.kitchenSubTab || 'pantry';
      const isShopping = (curSub === 'shopping');
      const finalName = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : (m ? m.name : 'Food Item');
      const finalAmt = (amtInput && !isNaN(parseFloat(amtInput.value))) ? parseFloat(amtInput.value) : 1;
      const finalRemAmt = (amtRemInput && !isNaN(parseFloat(amtRemInput.value))) ? parseFloat(amtRemInput.value) : finalAmt;
      const finalUnit = (unitSelect && unitSelect.value) ? unitSelect.value : 'items';
      const finalStorage = (storageSelect && storageSelect.value) ? storageSelect.value : 'fridge-main';
      const formatInput = document.getElementById('verify-item-format-input');
      const finalFormat = (formatInput && formatInput.value) ? formatInput.value : 'fresh';
      const expInput = document.getElementById('verify-item-expiration-date');
      let finalExp = (expInput && expInput.value) ? expInput.value : '';
      if (!finalExp) {
        const est = calculateSmartExpiration(finalName, (m && m.category) || 'produce', finalStorage, finalFormat);
        const d = new Date();
        d.setDate(d.getDate() + est.days);
        finalExp = d.toISOString().split('T')[0];
      }

      if (isShopping) {
        if (!Array.isArray(state.shoppingList)) state.shoppingList = [];
        state.shoppingList.push({
          id: `shop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: finalName,
          quantity: `${finalAmt} ${finalUnit}`,
          category: (m && m.category) ? m.category : 'produce',
          checked: false,
          source: 'Kitchen Verified Search'
        });
        saveAppState();
        if (typeof renderShoppingList === 'function') renderShoppingList();
        updateShoppingBadges();
        playChime('bell');
        alertBox(`Added ${finalAmt} ${finalUnit} of "${finalName}" to your Shopping List!`, "Added to Groceries");
      } else {
        if (!Array.isArray(state.pantry)) state.pantry = [];
        const baseKcal = (m && m.kcal != null) ? m.kcal : 100;
        const baseProt = (m && m.protein != null) ? m.protein : 2;
        const baseCarbs = (m && m.carbs != null) ? m.carbs : 15;
        const baseFat = (m && m.fat != null) ? m.fat : 1;
        const srv = (m && (m.serving || m.nutrition?.serving)) ? (m.serving || m.nutrition?.serving) : '1 serving';
        const srvG = (m && (m.servingGrams || m.nutrition?.servingGrams)) ? (m.servingGrams || m.nutrition?.servingGrams) : 100;

        state.pantry.push({
          id: `p-${Date.now()}`,
          name: finalName,
          genericName: (typeof extractGenericFoodName === 'function') ? extractGenericFoodName(finalName) : finalName,
          recipeId: (m && m.recipeId) || null,
          category: (m && m.category) || 'produce',
          storage: finalStorage,
          format: finalFormat,
          amount: finalAmt,
          amountRemaining: finalRemAmt,
          unit: finalUnit,
          serving: srv,
          servingGrams: srvG,
          dateAdded: new Date().toISOString().split('T')[0],
          expirationDate: finalExp,
          kcal: baseKcal,
          protein: baseProt,
          carbs: baseCarbs,
          fat: baseFat,
          fiber: (m && m.fiber) || 0,
          sugar: (m && m.sugar) || 0,
          satFat: (m && m.satFat) || 0,
          sodium: (m && m.sodium) || 0,
          water: (m && m.water) || 0,
          verifiedNutrients: (m && (m.verifiedNutrients || m.nutrition?.verifiedNutrients)) || {},
          isVerified: Boolean(m && m.isVerified),
          sourceBadge: (m && m.isVerified) ? '✓ Verified Reference' : '~ Recipe / USDA Estimate',
          nutrition: (m && m.nutrition) ? m.nutrition : {
            kcal: baseKcal,
            protein: baseProt,
            carbs: baseCarbs,
            fat: baseFat,
            fiber: (m && m.fiber) || 0,
            sugar: (m && m.sugar) || 0,
            satFat: (m && m.satFat) || 0,
            sodium: (m && m.sodium) || 0,
            water: (m && m.water) || 0,
            serving: srv,
            servingGrams: srvG,
            verifiedNutrients: (m && (m.verifiedNutrients || m.nutrition?.verifiedNutrients)) || {},
            micros: (m && m.micros) || {}
          }
        });

        saveAppState();
        renderPantry();
        playChime('bell');
        alertBox(`Added ${finalAmt} ${finalUnit} of "${finalName}" to ${finalStorage}!`, "Pantry Updated");
      }

      closeAddPantryItemModal();
      collapseKitchenHeaderSearch();
      state._pendingVerifyItem = null;
    }

    
    // ==============================================
    // CREATE CHOICE MODAL: CUSTOM FOOD VS RECIPE
    // ==============================================
    function openCreateChoiceModal(query = '') {
      const modal = document.getElementById('create-choice-modal');
      const titleEl = document.getElementById('create-choice-query-title');
      const q = query || state._currentKitchenSearchQuery || 'New Item';
      state._pendingCreateQuery = q;
      if (titleEl) titleEl.textContent = q;
      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function closeCreateChoiceModal() {
      const modal = document.getElementById('create-choice-modal');
      if (modal) modal.classList.add('hidden');
    }

    function proceedToCreateCustomFood() {
      closeCreateChoiceModal();
      collapseKitchenHeaderSearch();
      const q = state._pendingCreateQuery || '';
      // Open the unified creation popup with clean defaults
      openVerifyFoodModalBeforeAdding({
        name: q || 'Custom Food',
        category: 'produce',
        storage: 'fridge-main',
        amount: 1,
        unit: 'items',
        kcal: 100,
        protein: 2,
        carbs: 15,
        fat: 1,
        serving: '1 serving',
        servingGrams: 100,
        source: 'Custom Pantry Food',
        isVerified: false
      });
    }

    function proceedToCreateCustomRecipe() {
      const targetSnapshot = state.kitchenSearchTarget ? { ...state.kitchenSearchTarget } : null;
      const weekSnapshot = state.activeMealPlanWeek || 'thisWeek';
      closeCreateChoiceModal();
      collapseKitchenHeaderSearch();
      const q = state._pendingCreateQuery || '';
      if (targetSnapshot && targetSnapshot.mode === 'mealplan') {
        window._onRecipeCreatedHook = (newRec) => {
          ensureMealPlanWeeks();
          const sec = targetSnapshot.section || 'dinner';
          if (!Array.isArray(state.mealPlanWeeks[weekSnapshot][sec])) {
            state.mealPlanWeeks[weekSnapshot][sec] = [];
          }
          state.mealPlanWeeks[weekSnapshot][sec].push({
            id: `mp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            title: newRec.title,
            recipeId: newRec.id,
            ingredients: Array.isArray(newRec.ingredients) && newRec.ingredients.length > 0 ? [...newRec.ingredients] : [newRec.title],
            kcal: newRec.kcal || null,
            isLeftovers: false
          });
          saveAppState();
          renderWeeklyMealPlan();
        };
      } else {
        window._onRecipeCreatedHook = null;
      }
      if (typeof openAddRecipeModal === 'function') {
        openAddRecipeModal();
        const titleInput = document.getElementById('recipe-title-input');
        if (titleInput && q) titleInput.value = q;
      }
    }

    // ==============================================
    // AI DISH & LEFTOVERS ESTIMATOR ENGINE
    // ==============================================
    window._stagedAiDishPhoto = null;
    window._stagedAiDishClarifications = null;

    function setAiDishPortionQuickPill(text) {
      const input = document.getElementById('ai-dish-portion-input');
      if (input) {
        input.value = text;
        input.focus();
      }
    }

    function openAiDishEstimatorModal(dishName = '') {
      const modal = document.getElementById('ai-dish-estimator-modal');
      const nameInput = document.getElementById('ai-dish-name-input');
      const originInput = document.getElementById('ai-dish-origin-input');
      const portionInput = document.getElementById('ai-dish-portion-input');
      const ingInput = document.getElementById('ai-dish-ingredients-input');
      const destHint = document.getElementById('ai-dish-dest-hint');
      const reviewSection = document.getElementById('ai-dish-review-section');
      const clarifyingCard = document.getElementById('ai-dish-clarifying-card');
      const saveBtn = document.getElementById('btn-save-ai-dish-review');
      const estBtn = document.getElementById('btn-run-ai-dish-estimate');
      const q = dishName || state._currentKitchenSearchQuery || '';

      if (nameInput) nameInput.value = q;
      if (originInput) originInput.value = '';
      if (portionInput) portionInput.value = '';
      if (ingInput) ingInput.value = '';

      // Reset richness to standard
      const standardRadio = document.querySelector('input[name="ai-dish-richness"][value="standard"]');
      if (standardRadio) standardRadio.checked = true;

      window._stagedAiDishClarifications = null;
      if (clarifyingCard) clarifyingCard.classList.add('hidden');
      if (reviewSection) reviewSection.classList.add('hidden');
      if (saveBtn) saveBtn.classList.add('hidden');
      if (estBtn) {
        estBtn.classList.remove('hidden');
        estBtn.disabled = false;
      }

      clearAiDishPhoto();

      const curSub = state.kitchenSubTab || 'pantry';
      if (destHint) {
        destHint.textContent = (curSub === 'shopping') ? '🛒 Shopping List' : '🥫 Pantry (Leftovers / Fridge)';
      }

      if (modal) {
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    function closeAiDishEstimatorModal() {
      const modal = document.getElementById('ai-dish-estimator-modal');
      const reviewSection = document.getElementById('ai-dish-review-section');
      const clarifyingCard = document.getElementById('ai-dish-clarifying-card');
      const saveBtn = document.getElementById('btn-save-ai-dish-review');
      const estBtn = document.getElementById('btn-run-ai-dish-estimate');

      window._stagedAiDishClarifications = null;
      if (modal) modal.classList.add('hidden');
      if (clarifyingCard) clarifyingCard.classList.add('hidden');
      if (reviewSection) reviewSection.classList.add('hidden');
      if (saveBtn) saveBtn.classList.add('hidden');
      if (estBtn) {
        estBtn.classList.remove('hidden');
        estBtn.disabled = false;
      }
      window._stagedAiDishEstimate = null;
      clearAiDishPhoto();
    }

    function handleAiDishPhotoSelected(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        const b64 = (dataUrl.indexOf(',') !== -1) ? dataUrl.split(',')[1] : dataUrl;
        window._stagedAiDishPhoto = {
          base64Data: b64,
          mimeType: file.type || 'image/jpeg',
          previewUrl: dataUrl
        };

        const previewBox = document.getElementById('ai-dish-preview-box');
        const previewImg = document.getElementById('ai-dish-preview-img');
        const uploadLabel = document.getElementById('ai-dish-upload-label');
        const photoBadge = document.getElementById('ai-dish-photo-badge');

        if (previewImg) previewImg.src = dataUrl;
        if (previewBox) previewBox.classList.remove('hidden');
        if (uploadLabel) uploadLabel.classList.add('hidden');
        if (photoBadge) {
          photoBadge.textContent = '✓ Dish photo attached';
          photoBadge.className = 'text-[10px] text-pastel-mint font-bold';
        }
      };
      reader.readAsDataURL(file);
    }

    function clearAiDishPhoto() {
      window._stagedAiDishPhoto = null;
      const fileInput = document.getElementById('ai-dish-file-input');
      const previewBox = document.getElementById('ai-dish-preview-box');
      const uploadLabel = document.getElementById('ai-dish-upload-label');
      const photoBadge = document.getElementById('ai-dish-photo-badge');

      if (fileInput) fileInput.value = '';
      if (previewBox) previewBox.classList.add('hidden');
      if (uploadLabel) uploadLabel.classList.remove('hidden');
      if (photoBadge) {
        photoBadge.textContent = 'Optional but recommended';
        photoBadge.className = 'text-[10px] text-slate-400';
      }
    }

    // State for staged AI dish estimate awaiting user confirmation
    window._stagedAiDishEstimate = null;

    function renderAiDishClarifyingQuestions(questions) {
      const card = document.getElementById('ai-dish-clarifying-card');
      const list = document.getElementById('ai-dish-clarifying-list');
      if (!card || !list) return;

      list.innerHTML = '';
      window._stagedAiDishClarifications = { questions, answers: {} };

      questions.forEach((q, idx) => {
        const qDiv = document.createElement('div');
        qDiv.className = 'p-2.5 rounded-xl bg-dark-elevated border border-dark-border space-y-1.5';

        const label = document.createElement('div');
        label.className = 'text-[11px] font-bold text-white flex items-center justify-between';
        label.innerHTML = `<span>${q.label || q.question}</span><span id="clarify-choice-badge-${idx}" class="text-[10px] text-pastel-sky font-normal">Select an option</span>`;
        qDiv.appendChild(label);

        const optsDiv = document.createElement('div');
        optsDiv.className = 'flex flex-wrap gap-1.5';

        (q.options || []).forEach(opt => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'px-2.5 py-1 rounded-lg bg-dark-base border border-dark-border hover:border-pastel-sky text-slate-200 text-[10.5px] transition clarify-opt-btn';
          btn.textContent = opt;
          btn.onclick = () => {
            // Set choice
            window._stagedAiDishClarifications.answers[q.id || `q_${idx}`] = opt;
            // Highlight selected button
            optsDiv.querySelectorAll('.clarify-opt-btn').forEach(b => {
              b.classList.remove('bg-pastel-sky/20', 'border-pastel-sky', 'text-pastel-sky', 'font-bold');
              b.classList.add('bg-dark-base', 'border-dark-border', 'text-slate-200');
            });
            btn.classList.add('bg-pastel-sky/20', 'border-pastel-sky', 'text-pastel-sky', 'font-bold');
            btn.classList.remove('bg-dark-base', 'border-dark-border', 'text-slate-200');
            const badge = document.getElementById(`clarify-choice-badge-${idx}`);
            if (badge) badge.textContent = `✓ ${opt}`;
          };
          optsDiv.appendChild(btn);
        });

        qDiv.appendChild(optsDiv);
        list.appendChild(qDiv);
      });

      card.classList.remove('hidden');
    }

    async function submitAiDishClarifications(skip = false) {
      const card = document.getElementById('ai-dish-clarifying-card');
      if (card) card.classList.add('hidden');

      let clarificationSummary = '';
      if (!skip && window._stagedAiDishClarifications && window._stagedAiDishClarifications.answers) {
        const answers = window._stagedAiDishClarifications.answers;
        const parts = Object.entries(answers).map(([k, v]) => `${k}: ${v}`);
        if (parts.length > 0) {
          clarificationSummary = parts.join(', ');
        }
      }

      await runAiDishEstimation(clarificationSummary);
    }

    async function runAiDishEstimation(clarificationDetails = '') {
      const nameInput = document.getElementById('ai-dish-name-input');
      const originInput = document.getElementById('ai-dish-origin-input');
      const portionInput = document.getElementById('ai-dish-portion-input');
      const categoryInput = document.getElementById('ai-dish-category-input');
      const storageInput = document.getElementById('ai-dish-storage-input');
      const ingredientsInput = document.getElementById('ai-dish-ingredients-input');
      const statusBox = document.getElementById('ai-dish-estimating-status');
      const btn = document.getElementById('btn-run-ai-dish-estimate');
      const reviewSection = document.getElementById('ai-dish-review-section');
      const clarifyingCard = document.getElementById('ai-dish-clarifying-card');
      const saveBtn = document.getElementById('btn-save-ai-dish-review');

      const dishName = nameInput ? nameInput.value.trim() : '';
      if (!dishName) {
        alertBox("Please enter the name of the meal or dish.", "Name Required");
        return;
      }

      const origin = originInput ? originInput.value.trim() : 'Restaurant / Homemade';
      const portion = (portionInput && portionInput.value.trim()) ? portionInput.value.trim() : '1 serving';
      const category = categoryInput ? categoryInput.value : 'leftovers';
      const storage = storageInput ? storageInput.value : 'fridge-main';
      const ingredients = ingredientsInput ? ingredientsInput.value.trim() : '';

      const richnessRadio = document.querySelector('input[name="ai-dish-richness"]:checked');
      const richness = richnessRadio ? richnessRadio.value : 'standard';

      if (statusBox) statusBox.classList.remove('hidden');
      if (btn) btn.disabled = true;

      // Construct Gemini prompt synthesizing all user clues in consort
      const prompt = `You are an expert clinical dietitian and food scientist analyzing a prepared meal or leftover dish.
Estimate complete nutritional facts for this dish by considering all provided clues in consort:
- Dish Name: "${dishName}"
- Origin/Establishment: "${origin || 'Unknown origin'}"
- Portion/Amount: "${portion}"
- Preparation/Richness: "${richness}" (light = minimal oils/steamed; standard = regular restaurant/home prep; rich = fried, butter-basted, heavy cream or extra cheese)
- Known Ingredients: "${ingredients || 'Standard recipe components'}"
${clarificationDetails ? `- User Clarifications: "${clarificationDetails}"` : ''}
- Food Photo: ${window._stagedAiDishPhoto ? 'Visual appearance, portion mass, sauce density, and ingredients shown in attached photo' : 'No photo provided'}

RULES:
1. RESTAURANT CHAINS & BRANDS: If the origin or dish name mentions a specific restaurant chain (e.g. "Little Caesars", "Domino's", "Chipotle", "Panda Express", "McDonald's", etc.):
   - Reference published chain nutrition facts (e.g. for Little Caesars, calculate strictly per specified slice or piece, DO NOT calculate an entire 8-slice large pizza unless explicitly requested).
2. PORTION ACCURACY: Calculate strictly for the exact stated portion ("${portion}"). Never assume an entire restaurant party tray or multi-serving order if the user specified slices, bowls, or plates.
3. CLARIFYING QUESTIONS:
   - If NO photo is attached, NO previous user clarifications were provided (user clarifications are currently: "${clarificationDetails}"), AND key ambiguities make a calorie estimate vary wildly (e.g., user just says "Little Caesars Pizza" without specifying crust or slice count, or "Chicken Curry" without knowing if rice or naan is included):
   - You may ask 1 to 3 quick clarifying multiple-choice questions to resolve ambiguity.
   - If asking questions, respond strictly with JSON:
     {
       "needsClarification": true,
       "questions": [
         { "id": "crust", "label": "Crust Style", "options": ["Classic Round", "Thin Crust", "Deep Dish / Stuffed"] },
         { "id": "slices", "label": "Number of Slices", "options": ["1 slice", "2 slices", "3 slices", "Half pizza (4 slices)"] }
       ]
     }
4. When sufficient details exist (or if clarifications are provided), return full nutrition strictly in this JSON schema (no markdown, no code fence):
{
  "name": "${dishName}",
  "category": "${category}",
  "storage": "${storage}",
  "serving": "${portion}",
  "servingGrams": 280,
  "kcal": 550,
  "protein": 24,
  "carbs": 55,
  "fat": 22,
  "fiber": 4,
  "sugar": 6,
  "satFat": 7,
  "sodium": 820,
  "water": 180,
  "micros": {
    "vitA": 120,
    "vitC": 8,
    "vitD": 1.0,
    "vitE": 1.5,
    "vitK": 20,
    "vitB1": 0.25,
    "vitB2": 0.35,
    "vitB3": 4.5,
    "vitB5": 1.0,
    "vitB6": 0.5,
    "vitB7": 5.0,
    "vitB9": 55,
    "vitB12": 1.0,
    "choline": 80,
    "potassium": 550,
    "calcium": 180,
    "iron": 2.8,
    "magnesium": 45,
    "zinc": 2.4,
    "phosphorus": 220,
    "chloride": 400,
    "sulfur": 150,
    "copper": 0.25,
    "manganese": 0.5,
    "selenium": 20,
    "iodine": 30,
    "chromium": 6,
    "molybdenum": 10
  },
  "confidenceNotes": "Estimated for ${portion} from ${origin}"
}`;

      let estKcal = 550, estProt = 28, estCarbs = 45, estFat = 20, estFiber = 4, estSodium = 750, servingGrams = 280;
      let estSugar = 6, estSatFat = 5, estWater = 180;
      let parsed = null;

      try {
        const key = (window.state && window.state.geminiApiKey) || localStorage.getItem('focusflow_gemini_api_key') || '';
        if (key && typeof callGeminiGenerateContent === 'function') {
          const inlineImages = [];
          if (window._stagedAiDishPhoto && window._stagedAiDishPhoto.base64Data) {
            inlineImages.push({
              base64Data: window._stagedAiDishPhoto.base64Data,
              mimeType: window._stagedAiDishPhoto.mimeType || 'image/jpeg'
            });
          }

          const rawResponse = await callGeminiGenerateContent({
            prompt: prompt,
            inlineImages: inlineImages,
            key: key,
            expectJson: true
          });

          const resText = (rawResponse && typeof rawResponse === 'object' && rawResponse.text) ? rawResponse.text : (rawResponse || '');
          const cleanJson = resText.replace(/```json/gi, '').replace(/```/g, '').trim();
          parsed = JSON.parse(cleanJson);
        }
      } catch (err) {
        console.warn("Gemini Dish Estimator fallback:", err);
      }

      // Check if Gemini requested clarifying questions
      if (parsed && parsed.needsClarification && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        if (statusBox) statusBox.classList.add('hidden');
        if (btn) btn.disabled = false;
        renderAiDishClarifyingQuestions(parsed.questions);
        return;
      }

      if (parsed) {
        estKcal = Math.round(parsed.kcal || estKcal);
        estProt = parseFloat(parsed.protein || estProt);
        estCarbs = parseFloat(parsed.carbs || estCarbs);
        estFat = parseFloat(parsed.fat || estFat);
        estFiber = parseFloat(parsed.fiber || estFiber);
        estSugar = parseFloat(parsed.sugar || estSugar);
        estSatFat = parseFloat(parsed.satFat || estSatFat);
        estSodium = Math.round(parsed.sodium || estSodium);
        estWater = Math.round(parsed.water || estWater);
        servingGrams = Math.round(parsed.servingGrams || servingGrams);
      } else {
        // Clinical intelligent estimation fallback based on ingredients, origin, richness, and portion
        let multiplier = 1.0;
        const portionLower = portion.toLowerCase();
        const numMatch = portionLower.match(/(\d+(\.\d+)?)/);
        if (numMatch) {
          const n = parseFloat(numMatch[1]);
          if (/slice/i.test(portionLower)) multiplier = n * 0.45;
          else if (/bowl/i.test(portionLower)) multiplier = n * 1.0;
          else if (/cup/i.test(portionLower)) multiplier = n * 0.5;
          else if (/plate/i.test(portionLower)) multiplier = n * 1.1;
          else if (/half/i.test(portionLower)) multiplier = 0.5;
          else multiplier = Math.max(0.3, Math.min(n, 3.0));
        }

        const richnessMult = (richness === 'rich') ? 1.25 : (richness === 'light' ? 0.8 : 1.0);

        if (/curry|tikka|masala|butter/i.test(dishName + ' ' + ingredients)) {
          estKcal = Math.round(580 * multiplier * richnessMult);
          estProt = Math.round(32 * multiplier);
          estCarbs = Math.round(48 * multiplier);
          estFat = Math.round(26 * multiplier * richnessMult);
        } else if (/pizza/i.test(dishName + ' ' + origin)) {
          // Per slice baseline ~270 kcal
          const slices = (/slice/i.test(portionLower) && numMatch) ? parseFloat(numMatch[1]) : 2;
          estKcal = Math.round(270 * slices);
          estProt = Math.round(12 * slices);
          estCarbs = Math.round(31 * slices);
          estFat = Math.round(11 * slices * richnessMult);
          servingGrams = Math.round(105 * slices);
        } else if (/pasta|noodle|rice|pad thai/i.test(dishName + ' ' + ingredients)) {
          estKcal = Math.round(520 * multiplier * richnessMult);
          estProt = Math.round(20 * multiplier);
          estCarbs = Math.round(65 * multiplier);
          estFat = Math.round(18 * multiplier * richnessMult);
        } else if (/salad|bowl/i.test(dishName + ' ' + ingredients)) {
          estKcal = Math.round(380 * multiplier * richnessMult);
          estProt = Math.round(24 * multiplier);
          estCarbs = Math.round(24 * multiplier);
          estFat = Math.round(16 * multiplier * richnessMult);
        }
        estSugar = Math.round(estCarbs * 0.15);
        estSatFat = Math.round(estFat * 0.35);
        estWater = Math.round(servingGrams * 0.65);
      }

      // Synthesize complete micronutrients (all 13 vitamins + 14 minerals)
      const baseMicros = (parsed && parsed.micros && typeof parsed.micros === 'object') ? parsed.micros : {};
      const fallbackMicros = (typeof estimateMicronutrientsForFood === 'function')
        ? estimateMicronutrientsForFood(category, estKcal, estProt, estCarbs, estFat, dishName, servingGrams)
        : {};

      const microKeys = [
        'vitA', 'vitC', 'vitD', 'vitE', 'vitK', 'vitB1', 'vitB2', 'vitB3', 'vitB5', 'vitB6', 'vitB7', 'vitB9', 'vitB12', 'choline',
        'potassium', 'calcium', 'iron', 'magnesium', 'zinc', 'phosphorus', 'chloride', 'sulfur', 'copper', 'manganese', 'selenium', 'iodine', 'chromium', 'molybdenum'
      ];

      const resolvedMicros = {};
      microKeys.forEach(mk => {
        if (baseMicros[mk] !== undefined && baseMicros[mk] !== null && !isNaN(parseFloat(baseMicros[mk]))) {
          resolvedMicros[mk] = parseFloat(baseMicros[mk]);
        } else if (fallbackMicros[mk] !== undefined && fallbackMicros[mk] !== null) {
          resolvedMicros[mk] = parseFloat(fallbackMicros[mk]);
        } else {
          resolvedMicros[mk] = 0;
        }
      });

      const displayName = origin ? `${dishName} (${origin})` : dishName;

      // Stage estimate into window context so user can review and edit
      window._stagedAiDishEstimate = {
        dishName,
        origin,
        displayName,
        portion,
        category,
        storage,
        servingGrams,
        estKcal,
        estProt,
        estCarbs,
        estFat,
        estFiber,
        estSugar,
        estSatFat,
        estSodium,
        estWater,
        micros: resolvedMicros
      };

      // Populate core and extended macro review fields
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
      setVal('ai-dish-edit-kcal', estKcal);
      setVal('ai-dish-edit-protein', estProt);
      setVal('ai-dish-edit-carbs', estCarbs);
      setVal('ai-dish-edit-fat', estFat);
      setVal('ai-dish-edit-fiber', estFiber);
      setVal('ai-dish-edit-sugar', estSugar);
      setVal('ai-dish-edit-satFat', estSatFat);
      setVal('ai-dish-edit-sodium', estSodium);
      setVal('ai-dish-edit-water', estWater);
      setVal('ai-dish-edit-servingGrams', servingGrams);

      // Populate all 28 micronutrients
      microKeys.forEach(mk => {
        setVal(`ai-dish-edit-${mk}`, resolvedMicros[mk] ?? 0);
      });

      if (statusBox) statusBox.classList.add('hidden');
      if (btn) btn.disabled = false;

      // Reveal review section and Save button
      if (clarifyingCard) clarifyingCard.classList.add('hidden');
      if (reviewSection) reviewSection.classList.remove('hidden');
      if (saveBtn) saveBtn.classList.remove('hidden');
      if (btn) btn.classList.add('hidden');
      if (window.lucide) lucide.createIcons();
      playChime('bell');
    }

    function confirmAndSaveAiDish() {
      const staged = window._stagedAiDishEstimate;
      if (!staged) return;

      const getNum = (id, fallback) => {
        const el = document.getElementById(id);
        if (!el || isNaN(parseFloat(el.value))) return fallback;
        return parseFloat(el.value);
      };

      const kcal = Math.round(getNum('ai-dish-edit-kcal', staged.estKcal));
      const prot = getNum('ai-dish-edit-protein', staged.estProt);
      const carbs = getNum('ai-dish-edit-carbs', staged.estCarbs);
      const fat = getNum('ai-dish-edit-fat', staged.estFat);
      const fiber = getNum('ai-dish-edit-fiber', staged.estFiber);
      const sugar = getNum('ai-dish-edit-sugar', staged.estSugar);
      const satFat = getNum('ai-dish-edit-satFat', staged.estSatFat);
      const sodium = Math.round(getNum('ai-dish-edit-sodium', staged.estSodium));
      const water = Math.round(getNum('ai-dish-edit-water', staged.estWater));
      const servingGrams = Math.round(getNum('ai-dish-edit-servingGrams', staged.servingGrams));

      const catInput = document.getElementById('ai-dish-category-input');
      const storageInput = document.getElementById('ai-dish-storage-input');
      const category = catInput ? catInput.value : staged.category;
      const storage = storageInput ? storageInput.value : staged.storage;

      // Read edited micronutrients
      const microKeys = [
        'vitA', 'vitC', 'vitD', 'vitE', 'vitK', 'vitB1', 'vitB2', 'vitB3', 'vitB5', 'vitB6', 'vitB7', 'vitB9', 'vitB12', 'choline',
        'potassium', 'calcium', 'iron', 'magnesium', 'zinc', 'phosphorus', 'chloride', 'sulfur', 'copper', 'manganese', 'selenium', 'iodine', 'chromium', 'molybdenum'
      ];
      const editedMicros = {};
      microKeys.forEach(mk => {
        editedMicros[mk] = getNum(`ai-dish-edit-${mk}`, staged.micros[mk] || 0);
      });

      const curSub = state.kitchenSubTab || 'pantry';

      if (curSub === 'shopping') {
        if (!Array.isArray(state.shoppingList)) state.shoppingList = [];
        state.shoppingList.push({
          id: `shop-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: staged.displayName,
          quantity: staged.portion || '1 serving',
          category: category || 'other',
          checked: false,
          source: `AI Dish Estimation (${staged.origin})`
        });
        saveAppState();
        if (typeof renderShoppingList === 'function') renderShoppingList();
        updateShoppingBadges();
        playChime('bell');
        alertBox(`Added "${staged.displayName}" to your Shopping List!`, "Added to Groceries");
      } else {
        if (!Array.isArray(state.pantry)) state.pantry = [];
        state.pantry.push({
          id: `p-${Date.now()}`,
          name: staged.displayName,
          category: category,
          storage: storage,
          amount: 1,
          unit: staged.portion || 'serving',
          serving: staged.portion || '1 serving',
          servingGrams: servingGrams,
          dateAdded: new Date().toISOString().split('T')[0],
          expirationDate: finalExp,
          kcal: kcal,
          protein: prot,
          carbs: carbs,
          fat: fat,
          fiber: fiber,
          sugar: sugar,
          satFat: satFat,
          sodium: sodium,
          water: water,
          isVerified: false,
          sourceBadge: `✨ AI Synthesized (${staged.origin})`,
          nutrition: {
            kcal: kcal,
            protein: prot,
            carbs: carbs,
            fat: fat,
            fiber: fiber,
            sugar: sugar,
            satFat: satFat,
            sodium: sodium,
            water: water,
            serving: staged.portion || '1 serving',
            servingGrams: servingGrams,
            verifiedNutrients: {},
            micros: editedMicros
          }
        });
        saveAppState();
        renderPantry();
        playChime('bell');
        alertBox(`Saved "${staged.displayName}" (${kcal} kcal, ${prot}g protein) with complete macro & micro nutrients to your ${storage} zone!`, "Dish Added to Pantry");
      }

      window._stagedAiDishEstimate = null;
      closeAiDishEstimatorModal();
      collapseKitchenHeaderSearch();
    }

    if (typeof window !== 'undefined') {
      window.setPantryFormatFilter = setPantryFormatFilter;
      window.setPantryDetailFormat = setPantryDetailFormat;
      window.openManualNutritionForLoggedFood = openManualNutritionForLoggedFood;
      window.switchPantryMicroTab = switchPantryMicroTab;
      window.togglePantryDetailNutritionCard = togglePantryDetailNutritionCard;
      window.togglePantryFullNutritionBreakdown = togglePantryFullNutritionBreakdown;
      window.openManualNutritionModalForActivePantryItem = openManualNutritionModalForActivePantryItem;
      window.renderMicroBarRow = renderMicroBarRow;
      window.scalePantryDetailPortion = scalePantryDetailPortion;
      window.renderPantryDetailMacroDonut = renderPantryDetailMacroDonut;
      window.confirmAndSaveAiDish = confirmAndSaveAiDish;
      window.openNutrientBreakdownForSearchResult = openNutrientBreakdownForSearchResult;
      window.setAiDishPortionQuickPill = setAiDishPortionQuickPill;
      window.submitAiDishClarifications = submitAiDishClarifications;
      window.renderAiDishClarifyingQuestions = renderAiDishClarifyingQuestions;
      window.resetKitchenSearchTargetToPantry = resetKitchenSearchTargetToPantry;
      window.quickAddLeftoverFromSearch = quickAddLeftoverFromSearch;
      window.addSearchMatchToMealPlan = addSearchMatchToMealPlan;
      window.openMealNutritionBreakdown = openMealNutritionBreakdown;
      window.addDetailItemToMealPlan = addDetailItemToMealPlan;
      window.addDetailItemToShopping = addDetailItemToShopping;
    }
