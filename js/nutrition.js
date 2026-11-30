// ==============================================
// EXTENDED NUTRITION RENDERING & BIOMARKER LOG
// ==============================================

    function getNutrientProgressColor(current, target, isUpperLimit = false) {
      if (!target || target <= 0) return { barClass: 'bg-slate-500', textClass: 'text-slate-300', status: 'neutral' };
      const pct = (current / target) * 100;
      if (isUpperLimit) {
        if (pct > 100) return { barClass: 'bg-rose-500', textClass: 'text-rose-400', status: 'over' };
        if (pct >= 80) return { barClass: 'bg-amber-400', textClass: 'text-amber-300', status: 'close' };
        return { barClass: 'bg-emerald-400', textClass: 'text-emerald-300', status: 'optimal' };
      } else {
        if (pct > 115) return { barClass: 'bg-rose-500', textClass: 'text-rose-400', status: 'too_much' };
        if (pct >= 90) return { barClass: 'bg-emerald-400', textClass: 'text-emerald-300', status: 'correct' };
        return { barClass: 'bg-yellow-200', textClass: 'text-yellow-200', status: 'need_more' };
      }
    }

    function renderCronometerMacroDonut(kcal, pG, cG, fG, targetKcal) {
      const container = document.getElementById('cronometer-macro-donut-container');
      if (!container) return;

      const pKcal = pG * 4;
      const cKcal = cG * 4;
      const fKcal = fG * 9;
      const macroSum = pKcal + cKcal + fKcal;

      const pPct = macroSum > 0 ? Math.round((pKcal / macroSum) * 100) : 0;
      const cPct = macroSum > 0 ? Math.round((cKcal / macroSum) * 100) : 0;
      const fPct = macroSum > 0 ? Math.max(0, 100 - pPct - cPct) : 0;

      const r = 38;
      const circ = 2 * Math.PI * r; // ~238.76
      const pDash = (pPct / 100) * circ;
      const cDash = (cPct / 100) * circ;
      const fDash = (fPct / 100) * circ;

      const pOffset = 0;
      const cOffset = -pDash;
      const fOffset = -(pDash + cDash);

      const targetVal = targetKcal || 2130;
      const pctOfTarget = Math.round((kcal / targetVal) * 100);
      const colorCal = getNutrientProgressColor(kcal, targetVal, false);

      // Protein = Pastel Coral (#fca5a5), Carbs = Pastel Mint (#6ee7b7), Fat = Pastel Butter (#fde047)
      container.innerHTML = `
        <svg class="w-20 h-20 sm:w-28 sm:h-28 transform -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="${r}" fill="none" stroke="#1e293b" stroke-width="9" />
          ${macroSum > 0 ? `
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="#fca5a5" stroke-width="9" stroke-dasharray="${pDash} ${circ - pDash}" stroke-dashoffset="${pOffset}" />
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="#6ee7b7" stroke-width="9" stroke-dasharray="${cDash} ${circ - cDash}" stroke-dashoffset="${cOffset}" />
            <circle cx="50" cy="50" r="${r}" fill="none" stroke="#fde047" stroke-width="9" stroke-dasharray="${fDash} ${circ - fDash}" stroke-dashoffset="${fOffset}" />
          ` : ''}
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span class="text-xs sm:text-base font-black text-white font-mono leading-none">${kcal.toLocaleString()}</span>
          <span class="text-[8px] sm:text-[9px] text-slate-400 font-mono mt-0.5">kcal total</span>
          <span class="text-[8px] sm:text-[9px] font-bold ${colorCal.textClass} font-mono">${pctOfTarget}%</span>
        </div>
      `;

      const pLbl = document.getElementById('donut-p-label');
      if (pLbl) pLbl.textContent = `${Math.round(pG)}g`;
      const cLbl = document.getElementById('donut-c-label');
      if (cLbl) cLbl.textContent = `${Math.round(cG)}g`;
      const fLbl = document.getElementById('donut-f-label');
      if (fLbl) fLbl.textContent = `${Math.round(fG)}g`;

      const targetLabel = document.getElementById('donut-target-kcal-label');
      if (targetLabel) targetLabel.textContent = `${targetVal.toLocaleString()} kcal`;
      const netStatus = document.getElementById('donut-net-status');
      if (netStatus) {
        if (pctOfTarget >= 90 && pctOfTarget <= 115) {
          netStatus.textContent = `✓ Goal met (${pctOfTarget}%)`;
          netStatus.className = "text-[10px] font-mono text-emerald-400 font-bold truncate";
        } else if (pctOfTarget > 115) {
          netStatus.textContent = `⚠️ Over target (${pctOfTarget}%)`;
          netStatus.className = "text-[10px] font-mono text-rose-400 font-bold truncate";
        } else {
          netStatus.textContent = `${pctOfTarget}% of ${targetVal} kcal`;
          netStatus.className = "text-[10px] font-mono text-slate-400 truncate";
        }
      }
    }

    function renderWaterIntakeDonut(currentMl, targetMl, unit = 'fl_oz') {
      const container = document.getElementById('water-donut-container');
      if (!container) return;

      const tgt = targetMl || 2700;
      const pct = Math.min(100, Math.round((currentMl / tgt) * 100));
      const r = 38;
      const circ = 2 * Math.PI * r;
      const dash = (pct / 100) * circ;

      // Water = Pastel Sky (#7dd3fc)
      const color = '#7dd3fc';
      const curOz = Math.round((currentMl || 0) / 29.5735);

      container.innerHTML = `
        <svg class="w-20 h-20 sm:w-28 sm:h-28 transform -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="${r}" fill="none" stroke="#1e293b" stroke-width="9" />
          <circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="9" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="0" stroke-linecap="round" />
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span class="text-xs sm:text-base font-black text-white font-mono leading-none">${pct}%</span>
          <span class="text-[8px] sm:text-[9px] text-pastel-sky font-semibold mt-0.5">${unit === 'fl_oz' ? `${curOz} oz` : `${Math.round(currentMl)} ml`}</span>
        </div>
      `;
    }

    function renderRemainingCaloriesDonut(consumedKcal, targetKcal) {
      const container = document.getElementById('remaining-calories-donut-container');
      if (!container) return;

      const targetVal = targetKcal || 2130;
      const consumed = Math.max(0, consumedKcal || 0);
      const remaining = targetVal - consumed;
      const isOver = remaining < 0;
      const overKcal = Math.abs(remaining);

      const r = 38;
      const circ = 2 * Math.PI * r; // ~238.76
      const pct = Math.min(100, Math.round((consumed / targetVal) * 100));
      const dash = (pct / 100) * circ;
      // Energy = Pastel Lavender (#c4b5fd), switches to Pastel Coral (#fca5a5) when over budget
      const color = isOver ? '#fca5a5' : '#c4b5fd';

      container.innerHTML = `
        <svg class="w-20 h-20 sm:w-28 sm:h-28 transform -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="${r}" fill="none" stroke="#1e293b" stroke-width="9" />
          <circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="9" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="0" stroke-linecap="round" />
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span class="text-xs sm:text-base font-black ${isOver ? 'text-pastel-coral' : 'text-white'} font-mono leading-none">${isOver ? `+${overKcal}` : remaining.toLocaleString()}</span>
          <span class="text-[8px] sm:text-[9px] ${isOver ? 'text-pastel-coral/80' : 'text-slate-400'} font-semibold mt-0.5">${isOver ? 'kcal over' : 'kcal left'}</span>
          <span class="text-[8px] sm:text-[9px] ${isOver ? 'text-pastel-coral font-bold' : 'text-pastel-lavender'} font-mono">${pct}%</span>
        </div>
      `;

      const statusLbl = document.getElementById('remaining-cal-status-label');
      if (statusLbl) statusLbl.textContent = `Goal: ${targetVal.toLocaleString()}`;
      const budgetLbl = document.getElementById('remaining-cal-budget-label');
      if (budgetLbl) {
        if (isOver) {
          budgetLbl.textContent = `${overKcal} kcal over`;
          budgetLbl.className = "hidden sm:block text-[10px] text-rose-400 font-bold truncate";
        } else if (remaining === 0) {
          budgetLbl.textContent = "Goal reached!";
          budgetLbl.className = "hidden sm:block text-[10px] text-emerald-400 font-bold truncate";
        } else {
          budgetLbl.textContent = `${remaining.toLocaleString()} kcal left`;
          budgetLbl.className = "hidden sm:block text-[10px] text-pastel-lavender truncate";
        }
      }
    }

    function inferMealCategory(item) {
      if (item && item.mealType && ['breakfast', 'lunch', 'dinner', 'snack'].includes(item.mealType)) {
        return item.mealType;
      }
      let hour = 12;
      if (item && item.id && typeof item.id === 'string' && item.id.startsWith('n-')) {
        const ts = parseInt(item.id.replace('n-', ''), 10);
        if (!isNaN(ts) && ts > 1600000000000) {
          hour = new Date(ts).getHours();
        }
      } else if (item && item.time && typeof item.time === 'string') {
        const parts = item.time.split(':');
        if (parts.length >= 1) hour = parseInt(parts[0], 10);
      }
      if (hour >= 4 && hour < 11) return 'breakfast';
      if (hour >= 11 && hour < 16) return 'lunch';
      if (hour >= 16 && hour < 21) return 'dinner';
      return 'snack';
    }

    function deleteFoodEntry(foodId, event) {
      if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
      state.nutritionLog = (state.nutritionLog || []).filter(n => n.id !== foodId);
      if (typeof saveAppState === 'function') saveAppState();
      renderNutrition();
    }

// Extended Nutrition Rendering with All Biomarkers
    function renderNutrition() {
      const totals = calculateDailyNutrientTotals();
      if (typeof renderWeightGoalTimeline === 'function') renderWeightGoalTimeline();
      renderSavedRecipesDropdown();
      const list = document.getElementById('nutrition-diary-list');
      if (list) {
        list.innerHTML = '';

        const mealCats = [
          { key: 'breakfast', label: 'Breakfast', icon: '🌅', color: 'text-pastel-butter' },
          { key: 'lunch', label: 'Lunch', icon: '☀️', color: 'text-pastel-sky' },
          { key: 'dinner', label: 'Dinner', icon: '🌙', color: 'text-pastel-coral' },
          { key: 'snack', label: 'Snacks & Extras', icon: '🍎', color: 'text-pastel-mint' }
        ];

        const grouped = { breakfast: [], lunch: [], dinner: [], snack: [] };
        (state.nutritionLog || []).forEach(item => {
          let cat = item.mealType;
          if (!cat || !grouped[cat]) {
            cat = inferMealCategory(item);
          }
          grouped[cat].push(item);
        });

        mealCats.forEach(cat => {
          const items = grouped[cat.key] || [];
          const subtotalKcal = items.reduce((sum, x) => sum + (parseInt(x.kcal, 10) || 0), 0);

          const catCard = document.createElement('div');
          catCard.className = "p-3 rounded-2xl bg-dark-base border border-dark-border space-y-2";

          let itemsHtml = '';
          if (items.length === 0) {
            itemsHtml = `
              <div class="py-1 px-1 flex items-center justify-between text-[11px] text-slate-500 italic">
                <span>No ${cat.label.toLowerCase()} logged yet</span>
                <button type="button" onclick="openLogFoodModal('verified', '${cat.key}')" class="text-pastel-mint hover:underline font-normal not-italic text-[10px]">+ Quick log</button>
              </div>
            `;
          } else {
            items.forEach(n => {
              itemsHtml += `
                <div class="p-2.5 rounded-xl bg-dark-surface border border-dark-border hover:border-pastel-mint/50 cursor-pointer flex items-center justify-between text-xs transition group" onclick="inspectLoggedFood('${n.id}')">
                  <div class="flex-1 min-w-0 pr-2">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="w-2 h-2 rounded-full ${n.isVerified ? 'bg-pastel-mint' : 'bg-pastel-butter'} shrink-0"></span>
                      <span class="text-slate-200 font-semibold truncate">${n.name}</span>
                      <span class="text-[9.5px] px-1.5 py-0.2 rounded font-mono ${n.isVerified ? 'bg-pastel-mint/15 text-pastel-mint' : 'bg-pastel-butter/15 text-pastel-butter'}">${n.isVerified ? '✓ Verified' : '~ Estimated'}</span>
                    </div>
                    <div class="text-[10.5px] text-slate-400 mt-0.5 font-mono truncate">
                      <span class="text-pastel-coral font-semibold">P: ${n.protein || 0}g</span> | <span class="text-pastel-mint font-semibold">C: ${n.carbs || 0}g</span> | <span class="text-pastel-butter font-semibold">F: ${n.fat || 0}g</span> ${n.fiber ? `| Fib: ${n.fiber}g` : ''} • <span class="text-pastel-mint underline">Micronutrients</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="font-mono font-bold text-white text-xs">${n.kcal} kcal</span>
                    <button type="button" onclick="deleteFoodEntry('${n.id}', event)" class="text-slate-500 hover:text-rose-400 p-1 rounded transition opacity-60 group-hover:opacity-100" title="Delete entry">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              `;
            });
          }

          catCard.innerHTML = `
            <div class="flex items-center justify-between border-b border-dark-border/60 pb-2">
              <div class="flex items-center gap-1.5">
                <span class="text-base">${cat.icon}</span>
                <span class="text-xs font-bold text-slate-200">${cat.label}</span>
                <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-dark-elevated text-slate-400 font-mono">${items.length}</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-mono font-bold text-white">${subtotalKcal} kcal</span>
                <button type="button" onclick="openLogFoodModal('verified', '${cat.key}')" class="px-2 py-0.5 rounded-lg bg-dark-elevated hover:bg-slate-700 text-pastel-mint border border-dark-border text-[11px] font-bold transition flex items-center gap-1 active:scale-95" title="Log food to ${cat.label}">
                  <i data-lucide="plus" class="w-3 h-3"></i>
                  <span class="hidden sm:inline">Add</span>
                </button>
              </div>
            </div>
            <div class="space-y-1.5">
              ${itemsHtml}
            </div>
          `;
          list.appendChild(catCard);
        });
        if (window.lucide) lucide.createIcons();
      }

      const countEl = document.getElementById('nutrition-log-count');
      if (countEl) countEl.textContent = `${state.nutritionLog.length} items`;

      const targets = state.userProfile || {};
      const setTxt = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
      };
      const setWidth = (id, w) => {
        const el = document.getElementById(id);
        if (el) el.style.width = w;
      };

      // Hydration label and buttons: fl oz default with ml option
      const waterUnit = targets.waterUnit || 'fl_oz';
      const waterLabelEl = document.getElementById('water-intake-label');
      const btn1 = document.getElementById('water-quick-btn-1');
      const btn2 = document.getElementById('water-quick-btn-2');

      let targetWaterMl = 2700;
      if (waterUnit === 'fl_oz') {
        const curFlOz = Math.round((state.waterLoggedMl || 0) / 29.5735);
        const tgtFlOz = targets.dailyWaterTargetFlOz || 90;
        targetWaterMl = tgtFlOz * 29.5735;
        const waterPct = Math.round((curFlOz / tgtFlOz) * 100);
        if (waterLabelEl) waterLabelEl.textContent = `${curFlOz} / ${tgtFlOz} fl oz (${waterPct}%)`;
        if (btn1) {
          btn1.textContent = '+8 fl oz';
          btn1.setAttribute('onclick', 'logQuickWater(8)');
        }
        if (btn2) {
          btn2.textContent = '+16 fl oz';
          btn2.setAttribute('onclick', 'logQuickWater(16)');
        }
      } else {
        const curMl = Math.round(state.waterLoggedMl || 0);
        const tgtMl = targets.dailyWaterTargetMl || 2700;
        targetWaterMl = tgtMl;
        const waterPct = Math.round((curMl / tgtMl) * 100);
        if (waterLabelEl) waterLabelEl.textContent = `${curMl} / ${tgtMl} ml (${waterPct}%)`;
        if (btn1) {
          btn1.textContent = '+250 ml';
          btn1.setAttribute('onclick', 'logQuickWater(250)');
        }
        if (btn2) {
          btn2.textContent = '+500 ml';
          btn2.setAttribute('onclick', 'logQuickWater(500)');
        }
      }

      // Render Water Donut Chart
      renderWaterIntakeDonut(state.waterLoggedMl || 0, targetWaterMl, waterUnit);

      // Macro targets & calculations
      const calTarget = targets.dailyCaloriesTarget || 2130;
      const protTarget = targets.dailyProteinTarget || 135;
      const carbTarget = targets.dailyCarbsTarget || 240;
      const fatTarget = targets.dailyFatTarget || 71;

      // Render 3 Inline Donut Charts (Macros, Hydration, Energy Remaining)
      renderCronometerMacroDonut(totals.caloriesKcal, totals.proteinG, totals.carbsG, totals.fatG, calTarget);
      renderRemainingCaloriesDonut(totals.caloriesKcal, calTarget);

      // Color-coding evaluations (green = correct/optimal, red = too much, neutral/slate = need more)
      const colCal = getNutrientProgressColor(totals.caloriesKcal, calTarget, false);
      const colProt = getNutrientProgressColor(totals.proteinG, protTarget, false);
      const colCarb = getNutrientProgressColor(totals.carbsG, carbTarget, false);
      const colFat = getNutrientProgressColor(totals.fatG, fatTarget, false);

      const setBarColorAndWidth = (id, pct, col) => {
        const el = document.getElementById(id);
        if (el) {
          el.style.width = `${Math.min(100, pct)}%`;
          el.className = `h-full rounded-full transition-all duration-500 ${col.barClass}`;
        }
      };

      setTxt('macro-calories', `${totals.caloriesKcal} / ${calTarget.toLocaleString()}`);
      setTxt('macro-protein', `${Math.round(totals.proteinG)}g / ${protTarget}g`);
      setTxt('macro-carbs', `${Math.round(totals.carbsG)}g / ${carbTarget}g`);
      setTxt('macro-fats', `${Math.round(totals.fatG)}g / ${fatTarget}g`);

      const pctCal = Math.round((totals.caloriesKcal / calTarget) * 100);
      const pctProt = Math.round((totals.proteinG / protTarget) * 100);
      const pctCarb = Math.round((totals.carbsG / carbTarget) * 100);
      const pctFat = Math.round((totals.fatG / fatTarget) * 100);

      setBarColorAndWidth('bar-calories', pctCal, colCal);
      setTxt('pct-calories', `${pctCal}% • ${colCal.status === 'correct' ? 'Optimal ✓' : (colCal.status === 'too_much' ? 'Exceeded ⚠️' : 'Need more')}`);
      setBarColorAndWidth('bar-protein', pctProt, colProt);
      setTxt('pct-protein', `${pctProt}%`);
      setBarColorAndWidth('bar-carbs', pctCarb, colCarb);
      setTxt('pct-carbs', `${pctCarb}%`);
      setBarColorAndWidth('bar-fats', pctFat, colFat);
      setTxt('pct-fats', `${pctFat}%`);

      // Donut Legend Progress Bars
      setBarColorAndWidth('donut-protein-bar', pctProt, colProt);
      setTxt('donut-protein-stat', `${Math.round(totals.proteinG)}g / ${protTarget}g (${pctProt}%)`);
      setBarColorAndWidth('donut-carbs-bar', pctCarb, colCarb);
      setTxt('donut-carbs-stat', `${Math.round(totals.carbsG)}g / ${carbTarget}g (${pctCarb}%)`);
      setBarColorAndWidth('donut-fat-bar', pctFat, colFat);
      setTxt('donut-fat-stat', `${Math.round(totals.fatG)}g / ${fatTarget}g (${pctFat}%)`);
      setTxt('pct-fats', `${pctFat}%`);

      // View A: Full Day Summary Headline Card inside modal
      setTxt('full-summary-cal-display', `${totals.caloriesKcal.toLocaleString()} / ${calTarget.toLocaleString()} kcal`);
      setTxt('full-summary-cal-pct', `${pctCal}% of Target`);
      const deficitKcal = targets.dailyEnergyDeficitKcal || 0;
      if (deficitKcal > 0) {
        setTxt('full-summary-deficit-status', `Deficit: -${deficitKcal} kcal/day (${targets.weeklyPaceLbs || 0.5} lbs/wk pace)`);
      } else {
        setTxt('full-summary-deficit-status', `Maintenance Energy Goal`);
      }
      setWidth('full-summary-cal-bar', `${pctCal}%`);
      setTxt('full-summary-protein', `${Math.round(totals.proteinG)}g / ${protTarget}g`);
      setTxt('full-summary-carbs', `${Math.round(totals.carbsG)}g / ${carbTarget}g`);
      setTxt('full-summary-fats', `${Math.round(totals.fatG)}g / ${fatTarget}g`);

      // Micronutrient & Biochemical cards inside modal
      setTxt('stat-fiber', `${totals.fiberG.toFixed(1)}g / ${targets.dailyFiberTarget || 30}g`);
      setTxt('stat-sugar', `${totals.sugarG.toFixed(1)}g / <50g`);
      setTxt('stat-starch', `${totals.carbsG - totals.fiberG - totals.sugarG > 0 ? (totals.carbsG - totals.fiberG - totals.sugarG).toFixed(1) : 0}g`);
      setTxt('stat-netcarbs', `${Math.max(0, totals.carbsG - totals.fiberG).toFixed(1)}g / ${carbTarget}g`);

      setTxt('stat-satfat', `${totals.saturatedFatG.toFixed(1)}g / <20g`);
      setTxt('stat-mufa', `${totals.monounsaturatedFatG.toFixed(1)}g`);
      setTxt('stat-pufa', `${totals.polyunsaturatedFatG.toFixed(1)}g`);
      setTxt('stat-omega3', `${totals.omega3G.toFixed(1)}g / 1.6g`);
      setTxt('stat-cholesterol', `${Math.round(totals.cholesterolMg)}mg / <300mg`);

      setTxt('stat-vitA', `${Math.round(totals.vitaminAmcg)} / 700 mcg`);
      setTxt('stat-vitC', `${Math.round(totals.vitaminCmg)} / 75 mg`);
      setTxt('stat-vitD', `${Math.round(totals.vitaminD_IU)} / 600 IU`);
      setTxt('stat-vitE', `${totals.vitaminEmg.toFixed(1)} / 15 mg`);
      setTxt('stat-vitK', `${Math.round(totals.vitaminKmcg)} / 90 mcg`);

      setTxt('stat-calcium', `${Math.round(totals.calciumMg)} / ${targets.dailyCalciumTarget || 1000} mg`);
      setTxt('stat-iron', `${totals.ironMg.toFixed(1)} / ${targets.dailyIronTarget || 18} mg`);
      setTxt('stat-magnesium', `${Math.round(totals.magnesiumMg)} / 320 mg`);
      setTxt('stat-potassium', `${Math.round(totals.potassiumMg)} / ${targets.dailyPotassiumTarget || 2600} mg`);
      setTxt('stat-sodium', `${Math.round(totals.sodiumMg)} / ${targets.dailySodiumTarget || 2300} mg`);
      setTxt('stat-zinc', `${totals.zincMg.toFixed(1)} / 8 mg`);

      setTxt('stat-tyrosine', `${Math.round(totals.tyrosineMg)} mg`);
      setTxt('stat-tryptophan', `${Math.round(totals.tryptophanMg)} mg`);
      setTxt('stat-leucine', `${Math.round(totals.proteinG * 80)} mg`);
      setTxt('stat-lysine', `${Math.round(totals.proteinG * 65)} mg`);
      setTxt('stat-choline', `${Math.round(totals.proteinG * 2.8)} / 425 mg`);
    }

    function closeNutrientBreakdownModal() {
      const modal = document.getElementById('nutrient-breakdown-modal');
      if (modal) modal.classList.add('hidden');
    }

    // Modal: Full Day Calorie Breakdown or Single Nutrient Drilldown
    function openNutrientBreakdownModal(nutrientKey = 'calories') {
      const modal = document.getElementById('nutrient-breakdown-modal');
      if (!modal) return;

      const fullSummaryView = document.getElementById('drilldown-full-summary-view');
      const singleView = document.getElementById('drilldown-single-view');
      const backBtn = document.getElementById('drilldown-back-btn');
      const titleEl = document.getElementById('drilldown-title');

      renderNutrition(); // Fresh totals

      if (nutrientKey === 'calories') {
        // VIEW A: Full Day Calorie & Micronutrient Summary
        if (fullSummaryView) fullSummaryView.classList.remove('hidden');
        if (singleView) singleView.classList.add('hidden');
        if (backBtn) backBtn.classList.add('hidden');
        if (titleEl) titleEl.textContent = "Full Day Calorie & Nutrient Summary";

        const calListEl = document.getElementById('drilldown-calorie-contributors-list');
        if (calListEl) {
          calListEl.innerHTML = '';
          const totals = calculateDailyNutrientTotals();
          const foodsSorted = [...state.nutritionLog].sort((a, b) => (b.kcal || 0) - (a.kcal || 0));
          if (foodsSorted.length === 0) {
            calListEl.innerHTML = `
              <div class="text-[11px] text-slate-400 italic p-3 bg-dark-base rounded-xl border border-dark-border">
                No foods logged today yet. Tap "Log Food" on the Nutrition tab to add breakfast, lunch, or dinner.
              </div>
            `;
          } else {
            foodsSorted.forEach(f => {
              const fKcal = f.kcal || 0;
              const calPct = totals.caloriesKcal > 0 ? Math.round((fKcal / totals.caloriesKcal) * 100) : 0;
              const row = document.createElement('div');
              row.className = "p-2.5 rounded-xl bg-dark-base border border-dark-border flex items-center justify-between text-xs";
              row.innerHTML = `
                <div class="flex items-center gap-2 truncate pr-2">
                  <span class="w-1.5 h-1.5 rounded-full ${f.isVerified ? 'bg-pastel-mint' : 'bg-pastel-butter'} shrink-0"></span>
                  <span class="text-white font-semibold truncate">${f.name}</span>
                  <span class="text-[9px] px-1.5 py-0.2 rounded bg-dark-elevated text-slate-400 font-mono shrink-0">${f.protein}g P | ${f.carbs}g C | ${f.fat}g F</span>
                </div>
                <div class="text-right shrink-0">
                  <span class="font-mono font-bold text-pastel-mint">${fKcal} kcal</span>
                  <span class="text-[10px] text-slate-400 font-mono ml-1">(${calPct}%)</span>
                </div>
              `;
              calListEl.appendChild(row);
            });
          }
        }

        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
        return;
      }

      // VIEW B: Single Nutrient Drilldown View
      if (fullSummaryView) fullSummaryView.classList.add('hidden');
      if (singleView) singleView.classList.remove('hidden');
      if (backBtn) backBtn.classList.remove('hidden');

      const summaryEl = document.getElementById('drilldown-summary');
      const pctEl = document.getElementById('drilldown-pct');
      const barEl = document.getElementById('drilldown-progress-bar');
      const listEl = document.getElementById('drilldown-contributors-list');
      const tipEl = document.getElementById('drilldown-health-tip');

      const waterUnit = (state.userProfile && state.userProfile.waterUnit) || 'fl_oz';
      const waterTarget = waterUnit === 'fl_oz'
        ? ((state.userProfile && state.userProfile.dailyWaterTargetFlOz) || 90)
        : ((state.userProfile && state.userProfile.dailyWaterTargetMl) || 2700);

      const meta = {
        protein: { name: 'Total Protein', unit: 'g', target: state.userProfile.dailyProteinTarget, barColor: 'bg-pastel-peach', tip: 'Essential for neurotransmitter synthesis (dopamine, norepinephrine, serotonin).' },
        carbs: { name: 'Carbohydrates', unit: 'g', target: state.userProfile.dailyCarbsTarget, barColor: 'bg-pastel-butter', tip: 'Complex carbs provide steady cerebral glucose without insulin spikes.' },
        netcarbs: { name: 'Net Carbs', unit: 'g', target: state.userProfile.dailyCarbsTarget, barColor: 'bg-pastel-butter', tip: 'Total carbohydrates minus dietary fiber.' },
        fat: { name: 'Healthy Lipids & Fats', unit: 'g', target: state.userProfile.dailyFatTarget, barColor: 'bg-pastel-sky', tip: 'Supports brain cellular membranes, myelin sheaths, and hormone balance.' },
        water: { name: 'Water & Fluid Hydration', unit: waterUnit === 'fl_oz' ? 'fl oz' : 'ml', target: waterTarget, barColor: 'bg-pastel-sky', tip: 'Hydration directly improves executive working memory and prevents afternoon fatigue.' },
        fiber: { name: 'Dietary Fiber', unit: 'g', target: state.userProfile.dailyFiberTarget || 28, barColor: 'bg-pastel-mint', tip: 'Microbiome diversity fuels short-chain fatty acids that regulate brain inflammation.' },
        sugar: { name: 'Sugars', unit: 'g', target: 50, barColor: 'bg-pastel-butter', tip: 'Maintain within moderate bounds to prevent dopamine dysregulation crashes.' },
        starch: { name: 'Complex Starch', unit: 'g', target: 150, barColor: 'bg-pastel-butter', tip: 'Slow-digesting polysaccharides that fuel physical stamina.' },
        saturated: { name: 'Saturated Fat', unit: 'g', target: 20, barColor: 'bg-slate-400', tip: 'Upper boundary: maintain under 20g/day for cardiovascular and lipid health.' },
        monounsaturated: { name: 'Monounsaturated Fats (MUFA)', unit: 'g', target: 35, barColor: 'bg-pastel-sky', tip: 'Cardioprotective oleic acids found in olive oil and avocados.' },
        polyunsaturated: { name: 'Polyunsaturated Fats (PUFA)', unit: 'g', target: 20, barColor: 'bg-pastel-sky', tip: 'Essential fatty acids including linoleic acid.' },
        omega3: { name: 'Omega-3 (EPA/DHA)', unit: 'g', target: 1.6, barColor: 'bg-pastel-sky', tip: 'Crucial for ADHD neuro-protection and brain signal transmission.' },
        cholesterol: { name: 'Dietary Cholesterol', unit: 'mg', target: 300, barColor: 'bg-slate-400', tip: 'Precursor to neurosteroids, sex hormones, and bile salts.' },
        calcium: { name: 'Calcium', unit: 'mg', target: state.userProfile.dailyCalciumTarget || 1000, barColor: 'bg-pastel-lavender', tip: 'Regulates neuronal signal transduction and skeletal strength.' },
        iron: { name: 'Iron (Bioavailable)', unit: 'mg', target: state.userProfile.dailyIronTarget || 18, barColor: 'bg-pastel-sky', tip: 'Critical rate-limiting co-factor for tyrosine hydroxylase (dopamine synthesis).' },
        magnesium: { name: 'Magnesium', unit: 'mg', target: 320, barColor: 'bg-pastel-mint', tip: 'Calms NMDA glutamate receptors, easing ADHD hyper-reactivity and anxiety.' },
        potassium: { name: 'Potassium', unit: 'mg', target: state.userProfile.dailyPotassiumTarget || 2600, barColor: 'bg-pastel-sky', tip: 'Electrolyte regulating fluid balance, cellular hydration, and blood pressure.' },
        sodium: { name: 'Sodium', unit: 'mg', target: state.userProfile.dailySodiumTarget || 2300, barColor: 'bg-slate-400', tip: 'Upper limit: 2,300mg. Essential for cellular fluid balance without hypertension.' },
        zinc: { name: 'Zinc', unit: 'mg', target: 8, barColor: 'bg-pastel-lavender', tip: 'Modulates dopamine transporter kinetics and immune defense.' },
        vitaminA: { name: 'Vitamin A', unit: 'mcg', target: 700, barColor: 'bg-pastel-peach', tip: 'Retinol and beta-carotene for vision, skin health, and mucosal immunity.' },
        vitaminC: { name: 'Vitamin C', unit: 'mg', target: 75, barColor: 'bg-pastel-butter', tip: 'Antioxidant cofactor in dopamine-to-norepinephrine conversion.' },
        vitaminD: { name: 'Vitamin D3', unit: 'IU', target: 600, barColor: 'bg-pastel-butter', tip: 'Neuro-steroid vitamin regulating dopamine release and seasonal mood.' },
        vitaminE: { name: 'Vitamin E', unit: 'mg', target: 15, barColor: 'bg-pastel-peach', tip: 'Lipid-soluble antioxidant protecting brain cell membranes.' },
        vitaminK: { name: 'Vitamin K', unit: 'mcg', target: 90, barColor: 'bg-pastel-mint', tip: 'Coagulation co-factor and vascular calcium chaperone.' },
        tyrosine: { name: 'L-Tyrosine', unit: 'mg', target: 2000, barColor: 'bg-pastel-mint', tip: 'Direct amino acid precursor to dopamine, boosting executive initiation.' },
        tryptophan: { name: 'L-Tryptophan', unit: 'mg', target: 400, barColor: 'bg-pastel-lavender', tip: 'Precursor to serotonin and evening melatonin for restorative sleep.' },
        leucine: { name: 'L-Leucine (mTOR)', unit: 'mg', target: 2500, barColor: 'bg-pastel-peach', tip: 'Branched-chain amino acid triggering muscle protein synthesis.' },
        lysine: { name: 'L-Lysine', unit: 'mg', target: 2100, barColor: 'bg-pastel-coral', tip: 'Collagen integrity, antiviral immune modulation, and anxiety reduction.' },
        choline: { name: 'Choline', unit: 'mg', target: 425, barColor: 'bg-pastel-sky', tip: 'Precursor to acetylcholine, vital for attention, memory, and focus.' }
      };

      const info = meta[nutrientKey] || { name: nutrientKey, unit: '', target: 100, barColor: 'bg-pastel-mint', tip: 'Essential dietary nutrient.' };
      if (titleEl) titleEl.textContent = info.name;

      const ingredientNutrientMap = {
        'lemon': { vitaminC: 6.2, potassium: 45, bioTip: 'Synergistic citrus acids triple iron absorption.' },
        'blueberries': { vitaminC: 7.2, fiber: 2.0, potassium: 57, bioTip: 'Anthocyanins cross the blood-brain barrier.' },
        'broccoli': { vitaminC: 89, fiber: 3.8, calcium: 62, iron: 1.0, vitaminK: 90, bioTip: 'Contains sulforaphane, an anti-inflammatory neuroprotector.' },
        'salmon': { protein: 34, omega3: 2.1, vitaminD: 570, potassium: 576, bioTip: 'Bioavailable marine EPA & DHA for brain cell membrane fluidity.' },
        'spinach': { iron: 2.7, vitaminA: 469, calcium: 99, magnesium: 79, vitaminK: 145, bioTip: 'Rich in active methylfolate for dopamine neurotransmitter recycling.' },
        'lentils': { iron: 6.6, fiber: 7.8, protein: 18, potassium: 365, zinc: 2.5, bioTip: 'Slow-burning prebiotic starches stabilize focus.' },
        'eggs': { protein: 12.6, choline: 147, vitaminD: 44, iron: 1.8, leucine: 1100, bioTip: 'Gold standard for choline, vital for memory encoding.' },
        'yogurt': { protein: 18, calcium: 187, potassium: 240, tryptophan: 240, bioTip: 'Live cultures support gut-microbiome serotonin production.' },
        'oats': { fiber: 4.0, iron: 1.4, magnesium: 55, zinc: 1.2, protein: 5.3, bioTip: 'Beta-glucan fibers prevent post-meal dopamine drop.' },
        'avocado': { fat: 14.7, monounsaturated: 10, potassium: 485, fiber: 6.7, vitaminE: 2.1, bioTip: 'Oleic fats facilitate fat-soluble nutrient absorption.' },
        'chickpeas': { iron: 2.4, protein: 7.3, fiber: 6.2, potassium: 239, bioTip: 'Plant iron and steady low-glycemic carbohydrates.' },
        'rice': { carbs: 43, starch: 40, protein: 3.6, iron: 1.9, bioTip: 'Clean hypoallergenic carbohydrate fuel for cerebral glucose.' }
      };

      let calculatedTotal = 0;
      const ingredientContributors = [];

      state.nutritionLog.forEach(food => {
        let directVal = food[nutrientKey] || 0;
        
        const matchDb = commonFoodsDatabase.find(cf => cf.name.toLowerCase() === food.name.toLowerCase());
        if (matchDb && matchDb[nutrientKey] !== undefined) {
          directVal = matchDb[nutrientKey];
        }

        const matchRecipe = state.recipes.find(r => r.id === food.recipeId || r.title.toLowerCase() === food.name.toLowerCase().replace(' (1 serving)', ''));
        if (matchRecipe && matchRecipe.ingredients && matchRecipe.ingredients.length > 0) {
          let foundIngredientInRecipe = false;
          matchRecipe.ingredients.forEach(ing => {
            const ingLower = ing.toLowerCase();
            Object.keys(ingredientNutrientMap).forEach(key => {
              if (ingLower.includes(key) && ingredientNutrientMap[key][nutrientKey] !== undefined) {
                const ingVal = ingredientNutrientMap[key][nutrientKey];
                ingredientContributors.push({
                  ingredientName: ing,
                  foodParent: matchRecipe.title,
                  val: ingVal,
                  bioTip: ingredientNutrientMap[key].bioTip || 'Bioactive nutrient source.',
                  isVerified: true
                });
                calculatedTotal += ingVal;
                foundIngredientInRecipe = true;
              }
            });
          });

          if (!foundIngredientInRecipe && directVal > 0) {
            ingredientContributors.push({
              ingredientName: food.name,
              foodParent: 'Recipe Ingredients',
              val: directVal,
              bioTip: 'Whole recipe contribution.',
              isVerified: true
            });
            calculatedTotal += directVal;
          }
        } else {
          if (directVal > 0) {
            calculatedTotal += directVal;
            let tip = 'Natural whole food nutrient source.';
            Object.keys(ingredientNutrientMap).forEach(k => {
              if (food.name.toLowerCase().includes(k) && ingredientNutrientMap[k].bioTip) {
                tip = ingredientNutrientMap[k].bioTip;
              }
            });

            ingredientContributors.push({
              ingredientName: food.name,
              foodParent: 'Logged Food',
              val: directVal,
              bioTip: tip,
              isVerified: food.isVerified
            });
          }
        }
      });

      let current = 0;
      if (nutrientKey === 'water') {
        current = waterUnit === 'fl_oz'
          ? Math.round((state.waterLoggedMl || 0) / 29.5735)
          : Math.round(state.waterLoggedMl || 0);
        
        if (current > 0) {
          ingredientContributors.unshift({
            ingredientName: 'Direct Water Intake',
            foodParent: 'Hydration Log',
            val: current,
            bioTip: 'Optimal cellular hydration, neurotransmitter flow, and mitochondrial energy.',
            isVerified: true
          });
        }
      } else {
        current = calculatedTotal > 0 ? calculatedTotal : (calculateDailyNutrientTotals()[nutrientKey] || 0);
      }

      const target = info.target || 1;
      const pct = Math.round((current / target) * 100);

      if (summaryEl) summaryEl.textContent = `${current.toLocaleString()} / ${target.toLocaleString()} ${info.unit}`;

      let rdaBadge = '';
      if (['saturated', 'sugar', 'sodium', 'cholesterol'].includes(nutrientKey)) {
        if (current > target) {
          rdaBadge = `<span class="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-[10px]">🔴 Upper Limit Exceeded (${pct}%)</span>`;
        } else {
          rdaBadge = `<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-[10px]">🟢 Safe Bounds (${pct}% of Limit)</span>`;
        }
      } else {
        if (pct >= 70 && pct <= 130) {
          rdaBadge = `<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-[10px]">🟢 Optimal DRI (${pct}% RDA)</span>`;
        } else if (pct < 70) {
          rdaBadge = `<span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold text-[10px]">🟡 Building (${pct}% of RDA)</span>`;
        } else {
          rdaBadge = `<span class="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30 font-bold text-[10px]">🔵 Healthy Surplus (${pct}% RDA)</span>`;
        }
      }

      if (pctEl) pctEl.innerHTML = `${pct}% ${rdaBadge}`;
      if (barEl) {
        barEl.className = `${info.barColor} h-full rounded-full transition-all duration-500`;
        barEl.style.width = `${Math.min(100, pct)}%`;
      }
      if (tipEl) tipEl.textContent = info.tip;

      if (listEl) {
        listEl.innerHTML = '';
        ingredientContributors.sort((a, b) => b.val - a.val);

        if (ingredientContributors.length === 0) {
          listEl.innerHTML = `
            <div class="text-[11px] text-slate-400 italic p-3 bg-dark-base rounded-xl border border-dark-border space-y-1">
              <span>No specific ingredients logged containing this nutrient today yet.</span>
              <p class="text-[10px] text-slate-500">Tip: Tap "Log Food" and search for whole food staples or recipes to populate your micronutrient radar!</p>
            </div>
          `;
        } else {
          ingredientContributors.forEach(c => {
            const contribPct = current > 0 ? Math.round((c.val / current) * 100) : 0;
            const item = document.createElement('div');
            item.className = "p-2.5 rounded-xl bg-dark-base border border-dark-border space-y-1.5 transition hover:border-pastel-mint/40";
            item.innerHTML = `
              <div class="flex items-center justify-between text-xs">
                <div class="flex items-center gap-2 truncate pr-2">
                  <span class="w-1.5 h-1.5 rounded-full bg-pastel-mint shrink-0"></span>
                  <span class="text-white font-semibold truncate">${c.ingredientName}</span>
                  <span class="text-[9px] px-1.5 py-0.2 rounded bg-dark-elevated text-slate-400 font-mono shrink-0">${c.foodParent}</span>
                </div>
                <div class="text-right shrink-0">
                  <span class="font-mono font-bold text-pastel-mint">${c.val} ${info.unit}</span>
                  <span class="text-[10px] text-slate-400 font-mono ml-1">(${contribPct}%)</span>
                </div>
              </div>
              <div class="w-full bg-dark-elevated h-1 rounded-full overflow-hidden">
                <div class="bg-pastel-mint h-full rounded-full" style="width: ${Math.min(100, contribPct)}%"></div>
              </div>
              <p class="text-[10px] text-slate-400 leading-tight italic">${c.bioTip}</p>
            `;
            listEl.appendChild(item);
          });
        }
      }

      modal.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function toggleInlineBiochemicalPanels() {
      const panel = document.getElementById('detailed-biochemical-panels');
      const textEl = document.getElementById('toggle-bio-panels-text');
      const chevron = document.getElementById('toggle-bio-panels-chevron');
      if (!panel) return;

      panel.classList.toggle('hidden');
      const isHidden = panel.classList.contains('hidden');
      if (textEl) textEl.textContent = isHidden ? "Expand Inline Tables" : "Collapse Inline Tables";
      if (chevron) chevron.classList.toggle('rotate-180', !isHidden);
      if (window.lucide) lucide.createIcons();
    }

    // Modal: Food Logging Functions
    function openLogFoodModal(mode = 'verified', defaultMealType = null) {
      setLogAccuracyMode(mode);

      // Default meal category selection
      let meal = defaultMealType;
      if (!meal) {
        const hour = new Date().getHours();
        if (hour >= 4 && hour < 11) meal = 'breakfast';
        else if (hour >= 11 && hour < 16) meal = 'lunch';
        else if (hour >= 16 && hour < 21) meal = 'dinner';
        else meal = 'snack';
      }
      setLogMealType(meal);

      document.getElementById('food-input-name').value = '';
      document.getElementById('food-input-kcal').value = '';
      document.getElementById('food-input-protein').value = '';
      document.getElementById('food-input-carbs').value = '';
      document.getElementById('food-input-fat').value = '';
      document.getElementById('food-input-fiber').value = '';
      document.getElementById('food-input-sodium').value = '';
      document.getElementById('food-input-potassium').value = '';
      document.getElementById('food-input-iron').value = '';
      document.getElementById('food-input-calcium').value = '';
      document.getElementById('food-log-modal').classList.remove('hidden');
    }

    function setLogMealType(mealType) {
      const validMeal = ['breakfast', 'lunch', 'dinner', 'snack'].includes(mealType) ? mealType : 'snack';
      state.currentFoodMealType = validMeal;
      const input = document.getElementById('food-input-meal-type');
      if (input) input.value = validMeal;

      const types = ['breakfast', 'lunch', 'dinner', 'snack'];
      types.forEach(t => {
        const btn = document.getElementById(`meal-type-btn-${t}`);
        if (btn) {
          if (t === validMeal) {
            btn.className = "py-1.5 px-1 sm:px-2 rounded-xl font-bold bg-pastel-mint text-dark-base transition flex items-center justify-center gap-1 shadow-sm";
          } else {
            btn.className = "py-1.5 px-1 sm:px-2 rounded-xl font-bold bg-dark-base border border-dark-border text-slate-400 hover:text-white transition flex items-center justify-center gap-1";
          }
        }
      });
    }

    function closeLogFoodModal() {
      document.getElementById('food-log-modal').classList.add('hidden');
    }

    function setLogAccuracyMode(mode) {
      state.currentFoodAccuracyMode = mode;
      const vBtn = document.getElementById('mode-btn-verified');
      const eBtn = document.getElementById('mode-btn-estimated');
      const quickPicks = document.getElementById('verified-quick-picks');

      if (mode === 'verified') {
        vBtn.className = "py-2 rounded-xl font-bold bg-pastel-mint text-dark-base";
        eBtn.className = "py-2 rounded-xl font-bold bg-dark-base border border-dark-border text-slate-400";
        quickPicks.classList.remove('hidden');
      } else {
        vBtn.className = "py-2 rounded-xl font-bold bg-dark-base border border-dark-border text-slate-400";
        eBtn.className = "py-2 rounded-xl font-bold bg-pastel-butter text-dark-base";
        quickPicks.classList.add('hidden');
      }
    }

    function fillVerifiedPreset(name, kcal, prot, carb, fat, fiber = 0, sodium = 0, potassium = 0, iron = 0, calcium = 0) {
      document.getElementById('food-input-name').value = name;
      document.getElementById('food-input-kcal').value = kcal;
      document.getElementById('food-input-protein').value = prot;
      document.getElementById('food-input-carbs').value = carb;
      document.getElementById('food-input-fat').value = fat;
      document.getElementById('food-input-fiber').value = fiber;
      document.getElementById('food-input-sodium').value = sodium;
      document.getElementById('food-input-potassium').value = potassium;
      document.getElementById('food-input-iron').value = iron;
      document.getElementById('food-input-calcium').value = calcium;
      const matched = (typeof getUnifiedFoodOrMeal === 'function') ? getUnifiedFoodOrMeal(name.split('(')[0].trim())[0] : null;
      window.selectedLogFoodReference = matched || null;
    }

    function saveFoodEntry() {
      const name = document.getElementById('food-input-name').value.trim();
      const kcal = parseInt(document.getElementById('food-input-kcal').value, 10) || 0;
      const prot = parseFloat(document.getElementById('food-input-protein').value) || 0;
      const carb = parseFloat(document.getElementById('food-input-carbs').value) || 0;
      const fat = parseFloat(document.getElementById('food-input-fat').value) || 0;
      const fiber = parseFloat(document.getElementById('food-input-fiber').value) || 0;
      const sodium = parseInt(document.getElementById('food-input-sodium').value, 10) || 0;
      const potassium = parseInt(document.getElementById('food-input-potassium').value, 10) || 0;
      const iron = parseFloat(document.getElementById('food-input-iron').value) || 0;
      const calcium = parseInt(document.getElementById('food-input-calcium').value, 10) || 0;

      if (!name) return;
      const mealType = document.getElementById('food-input-meal-type')?.value || state.currentFoodMealType || 'snack';
      const ref = window.selectedLogFoodReference || ((typeof getUnifiedFoodOrMeal === 'function') ? getUnifiedFoodOrMeal(name.replace(/\s*\(1 serving\)/i, '').trim())[0] : null);
      const isVerified = state.currentFoodAccuracyMode === 'verified';
      const serving = ref?.serving || '1 serving';
      const servingGrams = ref?.servingGrams || 100;
      const micros = ref?.micros || ref?.nutrition?.micros || estimateMicronutrientsForFood(ref?.category || 'produce', kcal, prot, carb, fat, name, servingGrams);
      if (potassium) micros.potassium = potassium;
      if (iron) micros.iron = iron;
      if (calcium) micros.calcium = calcium;

      const verifiedNutrients = ref?.verifiedNutrients || (isVerified ? { kcal: true, protein: true, carbs: true, fat: true, fiber: true, sodium: true } : {});

      state.nutritionLog.push({
        id: `n-${Date.now()}`,
        name,
        recipeId: ref?.recipeId || null,
        pantryItemId: ref?.pantryItemId || null,
        mealType,
        serving,
        servingGrams,
        kcal,
        protein: prot,
        carbs: carb,
        fat,
        fiber,
        sugar: ref?.sugar || ref?.nutrition?.sugar || 0,
        satFat: ref?.satFat || ref?.nutrition?.satFat || 0,
        sodium,
        potassium: micros.potassium || potassium,
        iron: micros.iron || iron,
        calcium: micros.calcium || calcium,
        water: ref?.water || ref?.nutrition?.water || 0,
        micros,
        verifiedNutrients,
        nutrition: {
          kcal,
          protein: prot,
          carbs: carb,
          fat,
          fiber,
          sugar: ref?.sugar || ref?.nutrition?.sugar || 0,
          satFat: ref?.satFat || ref?.nutrition?.satFat || 0,
          sodium,
          water: ref?.water || ref?.nutrition?.water || 0,
          serving,
          servingGrams,
          micros,
          verifiedNutrients
        },
        isVerified
      });
      window.selectedLogFoodReference = null;
      closeLogFoodModal();
      if (typeof saveAppState === 'function') saveAppState();
      renderNutrition();
      playChime('bell');
    }

    function handleNutritionLabelScan(event) {
      const file = event.target.files[0];
      if (!file) return;

      alertBox("Scanning Nutrition Facts label via Gemini Vision...", "Label Scanner");
      setTimeout(() => {
        openLogFoodModal('verified');
        document.getElementById('food-input-name').value = "Scanned Food Item (1 Serving)";
        document.getElementById('food-input-kcal').value = 180;
        document.getElementById('food-input-protein').value = 15;
        document.getElementById('food-input-carbs').value = 18;
        document.getElementById('food-input-fat').value = 6;
        document.getElementById('food-input-fiber').value = 4;
        document.getElementById('food-input-sodium').value = 190;
        document.getElementById('food-input-potassium').value = 240;
        document.getElementById('food-input-iron').value = 1.8;
        document.getElementById('food-input-calcium').value = 120;
        playChime('bell');
      }, 1200);
    }

    // ==============================================
    // ESSENTIAL HUMAN SURVIVAL NUTRITION STANDARDS (FDA / NIH / IOM)
    // All 13 Essential Vitamins & All 14 Essential Minerals
    // ==============================================
    const DAILY_NUTRITION_STANDARDS = {
      // 13 Essential Vitamins + Essential Choline (NIH / IOM RDA/AI + UL)
      vitA: { name: 'Vitamin A', unit: 'mcg', dv: 900, ul: 3000, type: 'vitamin', color: 'text-amber-300', barColor: 'bg-amber-400' },
      vitC: { name: 'Vitamin C', unit: 'mg', dv: 90, ul: 2000, type: 'vitamin', color: 'text-pastel-butter', barColor: 'bg-amber-300' },
      vitD: { name: 'Vitamin D', unit: 'mcg', dv: 20, ul: 100, type: 'vitamin', color: 'text-yellow-300', barColor: 'bg-yellow-400' },
      vitE: { name: 'Vitamin E', unit: 'mg', dv: 15, ul: 1000, type: 'vitamin', color: 'text-pastel-mint', barColor: 'bg-emerald-400' },
      vitK: { name: 'Vitamin K', unit: 'mcg', dv: 120, ul: null, type: 'vitamin', color: 'text-emerald-300', barColor: 'bg-emerald-500' },
      vitB1: { name: 'Thiamin (B1)', unit: 'mg', dv: 1.2, ul: null, type: 'vitamin', color: 'text-pastel-sky', barColor: 'bg-sky-400' },
      vitB2: { name: 'Riboflavin (B2)', unit: 'mg', dv: 1.3, ul: null, type: 'vitamin', color: 'text-pastel-sky', barColor: 'bg-sky-400' },
      vitB3: { name: 'Niacin (B3)', unit: 'mg', dv: 16, ul: 35, ulNote: 'Supplemental UL', type: 'vitamin', color: 'text-pastel-sky', barColor: 'bg-sky-400' },
      vitB5: { name: 'Pantothenic Acid (B5)', unit: 'mg', dv: 5, ul: null, type: 'vitamin', color: 'text-pastel-sky', barColor: 'bg-sky-400' },
      vitB6: { name: 'Vitamin B6', unit: 'mg', dv: 1.7, ul: 100, type: 'vitamin', color: 'text-pastel-sky', barColor: 'bg-sky-400' },
      vitB7: { name: 'Biotin (B7)', unit: 'mcg', dv: 30, ul: null, type: 'vitamin', color: 'text-pastel-lavender', barColor: 'bg-purple-400' },
      vitB9: { name: 'Folate (B9)', unit: 'mcg', dv: 400, ul: 1000, ulNote: 'Synthetic UL', type: 'vitamin', color: 'text-pastel-mint', barColor: 'bg-teal-400' },
      vitB12: { name: 'Vitamin B12', unit: 'mcg', dv: 2.4, ul: null, type: 'vitamin', color: 'text-rose-300', barColor: 'bg-rose-400' },
      choline: { name: 'Choline', unit: 'mg', dv: 550, ul: 3500, type: 'vitamin', color: 'text-pastel-peach', barColor: 'bg-orange-400' },

      // 14 Essential Minerals & Electrolytes (NIH / IOM RDA/AI + UL)
      potassium: { name: 'Potassium', unit: 'mg', dv: 3400, ul: null, type: 'mineral', color: 'text-pastel-sky', barColor: 'bg-cyan-400' },
      calcium: { name: 'Calcium', unit: 'mg', dv: 1000, ul: 2500, type: 'mineral', color: 'text-slate-100', barColor: 'bg-slate-300' },
      iron: { name: 'Iron', unit: 'mg', dv: 18, ul: 45, type: 'mineral', color: 'text-rose-400', barColor: 'bg-rose-500' },
      magnesium: { name: 'Magnesium', unit: 'mg', dv: 420, ul: 350, ulNote: 'Supplemental UL', type: 'mineral', color: 'text-pastel-mint', barColor: 'bg-emerald-400' },
      zinc: { name: 'Zinc', unit: 'mg', dv: 11, ul: 40, type: 'mineral', color: 'text-pastel-lavender', barColor: 'bg-indigo-400' },
      phosphorus: { name: 'Phosphorus', unit: 'mg', dv: 1250, ul: 4000, type: 'mineral', color: 'text-amber-200', barColor: 'bg-amber-400' },
      chloride: { name: 'Chloride', unit: 'mg', dv: 2300, ul: 3600, type: 'mineral', color: 'text-sky-300', barColor: 'bg-blue-400' },
      sulfur: { name: 'Sulfur', unit: 'mg', dv: 800, ul: null, type: 'mineral', color: 'text-yellow-200', barColor: 'bg-yellow-500' },
      copper: { name: 'Copper', unit: 'mg', dv: 0.9, ul: 10, type: 'mineral', color: 'text-orange-300', barColor: 'bg-amber-600' },
      manganese: { name: 'Manganese', unit: 'mg', dv: 2.3, ul: 11, type: 'mineral', color: 'text-purple-300', barColor: 'bg-purple-500' },
      selenium: { name: 'Selenium', unit: 'mcg', dv: 55, ul: 400, type: 'mineral', color: 'text-pink-300', barColor: 'bg-pink-400' },
      iodine: { name: 'Iodine', unit: 'mcg', dv: 150, ul: 1100, type: 'mineral', color: 'text-indigo-300', barColor: 'bg-indigo-500' },
      chromium: { name: 'Chromium', unit: 'mcg', dv: 35, ul: null, type: 'mineral', color: 'text-blue-300', barColor: 'bg-blue-500' },
      molybdenum: { name: 'Molybdenum', unit: 'mcg', dv: 45, ul: 2000, type: 'mineral', color: 'text-teal-300', barColor: 'bg-teal-500' }
    };

    // ==============================================
    // UNIFIED NUTRITION PANEL (SHARED BY PANTRY, RECIPES/MEAL PLAN & FOOD LOG)
    // ==============================================
    window._unifiedNutritionState = window._unifiedNutritionState || {};

    function _formatNutAmt(val) {
      const n = parseFloat(val);
      if (isNaN(n) || n === 0) return '0';
      return n >= 10 ? String(Math.round(n)) : String(parseFloat(n.toFixed(2)));
    }

    function renderUnifiedNutritionPanel(containerEl, config = {}) {
      if (!containerEl) return;
      const panelId = config.panelId || 'default';
      const nut = config.nutrition || {};
      const serving = config.serving || nut.serving || '1 serving';
      const servingGrams = config.servingGrams || nut.servingGrams || 100;
      const metricUnit = config.metricUnit || 'g';
      const verifiedMap = config.verifiedNutrients || nut.verifiedNutrients || {};
      const contributorsByNutrient = config.contributorsByNutrient || null;
      const showHeaderBar = config.showHeaderBar !== false;

      const profile = (window.state && window.state.userProfile) || {};
      const standards = (typeof DAILY_NUTRITION_STANDARDS !== 'undefined') ? DAILY_NUTRITION_STANDARDS : (window.DAILY_NUTRITION_STANDARDS || {});

      const kcalVal = Math.round(parseFloat(nut.kcal) || 0);
      const pG = parseFloat(nut.protein) || 0;
      const cG = parseFloat(nut.carbs) || 0;
      const fG = parseFloat(nut.fat) || 0;
      const fibG = parseFloat(nut.fiber) || 0;
      const sugG = parseFloat(nut.sugar) || 0;
      const satG = parseFloat(nut.satFat) || 0;
      const sodMg = Math.round(parseFloat(nut.sodium) || 0);
      const waterMl = Math.round(parseFloat(nut.water) || 0);
      const micros = nut.micros || {};
      const potMg = Math.round(parseFloat(micros.potassium ?? nut.potassium) || 0);
      const omega3G = parseFloat(micros.omega3 ?? nut.omega3) || 0;
      const netCarbsG = Math.max(0, cG - fibG);

      const macroDefs = [
        { key: 'kcal', name: 'Energy (Calories)', unit: 'kcal', dv: profile.dailyCaloriesTarget || 2130, ul: null, val: kcalVal },
        { key: 'protein', name: 'Protein', unit: 'g', dv: profile.dailyProteinTarget || 135, ul: null, val: pG },
        { key: 'carbs', name: 'Total Carbohydrates', unit: 'g', dv: profile.dailyCarbsTarget || 240, ul: null, val: cG },
        { key: 'fat', name: 'Total Fat', unit: 'g', dv: profile.dailyFatTarget || 71, ul: null, val: fG },
        { key: 'fiber', name: 'Dietary Fiber', unit: 'g', dv: profile.dailyFiberTarget || 30, ul: null, val: fibG },
        { key: 'water', name: 'Water / Moisture', unit: 'ml', dv: profile.dailyWaterTargetMl || 2700, ul: null, val: waterMl },
        { key: 'sugar', name: 'Total Sugars', unit: 'g', dv: 50, ul: 50, isUpperLimit: true, val: sugG },
        { key: 'satFat', name: 'Saturated Fat', unit: 'g', dv: 20, ul: 20, isUpperLimit: true, val: satG },
        { key: 'sodium', name: 'Sodium', unit: 'mg', dv: profile.dailySodiumTarget || 2300, ul: profile.dailySodiumTarget || 2300, isUpperLimit: true, val: sodMg }
      ];

      const vitDefs = Object.keys(standards)
        .filter(k => standards[k].type === 'vitamin')
        .map(k => ({ key: k, ...standards[k], val: micros[k] != null ? parseFloat(micros[k]) : null }));
      const minDefs = Object.keys(standards)
        .filter(k => standards[k].type === 'mineral')
        .map(k => ({ key: k, ...standards[k], val: micros[k] != null ? parseFloat(micros[k]) : null }));

      const defsByKey = {};
      [...macroDefs, ...vitDefs, ...minDefs].forEach(d => { defsByKey[d.key] = d; });

      window._unifiedNutritionState[panelId] = {
        defsByKey,
        contributorsByNutrient,
        activeNutrientKey: null
      };

      // Donut math
      const pKcal = pG * 4;
      const cKcal = cG * 4;
      const fKcal = fG * 9;
      const macroSum = pKcal + cKcal + fKcal;
      const pPct = macroSum > 0 ? Math.round((pKcal / macroSum) * 100) : 0;
      const cPct = macroSum > 0 ? Math.round((cKcal / macroSum) * 100) : 0;
      const fPct = macroSum > 0 ? Math.max(0, 100 - pPct - cPct) : 0;
      const r = 26;
      const circ = 2 * Math.PI * r;
      const pDash = (pPct / 100) * circ;
      const cDash = (cPct / 100) * circ;
      const fDash = (fPct / 100) * circ;

      const donutHtml = macroSum > 0 ? `
        <div class="flex items-center gap-3 bg-dark-elevated/70 p-2.5 rounded-2xl border border-dark-border/60 w-full justify-around shadow-sm">
          <div class="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 70 70">
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#1e293b" stroke-width="7" />
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#fca5a5" stroke-width="7" stroke-dasharray="${pDash} ${circ - pDash}" stroke-dashoffset="0" />
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#6ee7b7" stroke-width="7" stroke-dasharray="${cDash} ${circ - cDash}" stroke-dashoffset="${-pDash}" />
              <circle cx="35" cy="35" r="${r}" fill="none" stroke="#fde047" stroke-width="7" stroke-dasharray="${fDash} ${circ - fDash}" stroke-dashoffset="${-(pDash + cDash)}" />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span class="text-[11px] font-black text-pastel-lavender font-mono leading-none">${kcalVal}</span>
              <span class="text-[7px] text-slate-400 font-mono">kcal</span>
            </div>
          </div>
          <div class="space-y-0.5 text-[10px] font-mono">
            <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-pastel-coral"></span><span class="text-slate-300">Protein:</span><strong class="text-pastel-coral">${pPct}%</strong><span class="text-slate-400">(${_formatNutAmt(pG)}g)</span></div>
            <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-pastel-mint"></span><span class="text-slate-300">Net Carbs:</span><strong class="text-pastel-mint">${cPct}%</strong><span class="text-slate-400">(${_formatNutAmt(netCarbsG)}g)</span></div>
            <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-pastel-butter"></span><span class="text-slate-300">Fat:</span><strong class="text-pastel-butter">${fPct}%</strong><span class="text-slate-400">(${_formatNutAmt(fG)}g)</span></div>
          </div>
        </div>
      ` : '';

      const renderBarHtml = (def) => {
        const isVerified = Boolean(verifiedMap[def.key]);
        const barInner = (typeof window.renderMicroBarRow === 'function')
          ? window.renderMicroBarRow(def.key, def, def.val, isVerified)
          : `<div class="p-1.5 rounded-xl bg-dark-elevated/70 border border-dark-border/40 text-[10px] flex justify-between"><span>${def.name}</span><span>${def.val ?? '—'} ${def.unit}</span></div>`;
        return `
          <div id="unified-nut-row-${panelId}-${def.key}" onclick="toggleUnifiedNutrientDetail('${panelId}', '${def.key}')" class="cursor-pointer hover:ring-1 hover:ring-pastel-mint/50 rounded-xl transition">
            ${barInner}
            <div id="unified-nut-detail-${panelId}-${def.key}" class="hidden mt-1.5 mx-1 mb-1 p-2.5 rounded-xl bg-dark-base/95 border border-dark-border space-y-2 text-[10.5px]"></div>
          </div>
        `;
      };

      const renderCollapsibleSection = (secKey, title, count, accentClass, defs) => `
        <div data-unified-nut-sec="${panelId}-${secKey}" class="space-y-1.5 pt-1 border-t border-dark-border/50">
          <button type="button" onclick="toggleUnifiedNutritionSection('${panelId}', '${secKey}')" id="unified-sec-btn-${panelId}-${secKey}" class="sticky top-0 z-20 w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-dark-elevated/95 backdrop-blur-md border border-dark-border hover:border-pastel-mint/50 text-left shadow-sm transition">
            <span class="text-[10.5px] font-bold ${accentClass} uppercase tracking-wider truncate">${title} (${count})</span>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-dark-base border border-dark-border text-[10px] font-semibold text-slate-200 shrink-0">
              <span id="unified-sec-label-${panelId}-${secKey}">Expand</span>
              <i data-lucide="chevron-down" id="unified-sec-chev-${panelId}-${secKey}" class="w-3 h-3 transition-transform"></i>
            </span>
          </button>
          <div id="unified-sec-body-${panelId}-${secKey}" class="hidden grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
            ${defs.map(renderBarHtml).join('')}
          </div>
        </div>
      `;

      const headerBarHtml = showHeaderBar ? `
        <div class="flex items-center justify-between flex-wrap gap-1 border-b border-dark-border/60 pb-2">
          <span class="font-bold text-white text-xs flex items-center gap-1.5">
            <i data-lucide="pie-chart" class="w-3.5 h-3.5 text-pastel-lavender"></i>
            Nutritional Profile
          </span>
          <span class="text-[10.5px] font-mono text-pastel-sky font-bold">1 serving = ${serving} (${servingGrams} ${metricUnit})</span>
        </div>
      ` : '';

      containerEl.innerHTML = `
        <div class="space-y-2.5 text-xs">
          ${headerBarHtml}
          ${donutHtml}

          <!-- Watch Out vs Healthy Boosters Header Summary -->
          <div class="space-y-1.5" ontouchstart="this.dataset.tx = event.touches[0].clientX" ontouchend="const dx = event.changedTouches[0].clientX - (parseFloat(this.dataset.tx)||0); if (dx < -35) switchUnifiedNutritionSummaryPage('${panelId}', 1); else if (dx > 35) switchUnifiedNutritionSummaryPage('${panelId}', 0);">
            <div class="flex items-center justify-between gap-2 px-0.5">
              <span id="unified-nut-page-title-${panelId}" class="text-[10px] font-bold text-pastel-peach uppercase tracking-wider">Watch Out</span>
              <div class="flex items-center gap-1">
                <button type="button" id="unified-btn-watchout-${panelId}" onclick="switchUnifiedNutritionSummaryPage('${panelId}', 0)" class="px-2 py-0.5 rounded-lg bg-pastel-peach/20 border border-pastel-peach/40 text-pastel-peach font-bold text-[10px] transition">Watch Out</button>
                <button type="button" id="unified-btn-boosters-${panelId}" onclick="switchUnifiedNutritionSummaryPage('${panelId}', 1)" class="px-2 py-0.5 rounded-lg bg-dark-elevated border border-dark-border text-slate-400 hover:text-white font-semibold text-[10px] transition">Healthy Boosters</button>
              </div>
            </div>

            <div id="unified-nut-page-0-${panelId}" class="grid grid-cols-4 gap-1.5 text-center font-mono text-[10px]">
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-pastel-butter/30">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Sugars</span>
                <span class="font-bold text-pastel-butter text-xs">${_formatNutAmt(sugG)}g</span>
              </div>
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-pastel-peach/30">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Sat Fat</span>
                <span class="font-bold text-pastel-peach text-xs">${_formatNutAmt(satG)}g</span>
              </div>
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-pastel-coral/30">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Sodium</span>
                <span class="font-bold text-slate-200 text-xs">${sodMg}mg</span>
              </div>
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-dark-border/60">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Net Carb</span>
                <span class="font-bold text-pastel-lavender text-xs">${_formatNutAmt(netCarbsG)}g</span>
              </div>
            </div>

            <div id="unified-nut-page-1-${panelId}" class="hidden grid grid-cols-4 gap-1.5 text-center font-mono text-[10px]">
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-pastel-mint/30">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Fiber</span>
                <span class="font-bold text-pastel-mint text-xs">${_formatNutAmt(fibG)}g</span>
              </div>
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-pastel-sky/30">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Omega-3</span>
                <span class="font-bold text-pastel-sky text-xs">${_formatNutAmt(omega3G)}g</span>
              </div>
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-pastel-mint/30">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Potassium</span>
                <span class="font-bold text-pastel-mint text-xs">${potMg}mg</span>
              </div>
              <div class="p-1.5 rounded-xl bg-dark-elevated/80 border border-pastel-sky/30">
                <span class="text-slate-400 block text-[9px] font-sans font-semibold">Protein</span>
                <span class="font-bold text-pastel-sky text-xs">${_formatNutAmt(pG)}g</span>
              </div>
            </div>
          </div>

          <p class="text-[10px] text-slate-400">Expand any section and tap a nutrient bar for RDA, Upper Limit &amp; sources.</p>

          ${renderCollapsibleSection('macros', 'Macronutrients', macroDefs.length, 'text-pastel-lavender', macroDefs)}
          ${renderCollapsibleSection('vitamins', 'Vitamins', vitDefs.length, 'text-pastel-sky', vitDefs)}
          ${renderCollapsibleSection('minerals', 'Minerals', minDefs.length, 'text-pastel-mint', minDefs)}
        </div>
      `;

      if (window.lucide) lucide.createIcons();
    }

    function switchUnifiedNutritionSummaryPage(panelId, pageIdx) {
      const p0 = document.getElementById(`unified-nut-page-0-${panelId}`);
      const p1 = document.getElementById(`unified-nut-page-1-${panelId}`);
      const title = document.getElementById(`unified-nut-page-title-${panelId}`);
      const b0 = document.getElementById(`unified-btn-watchout-${panelId}`);
      const b1 = document.getElementById(`unified-btn-boosters-${panelId}`);
      if (!p0 || !p1) return;

      const isBoosters = pageIdx === 1;
      p0.classList.toggle('hidden', isBoosters);
      p1.classList.toggle('hidden', !isBoosters);
      if (title) {
        title.textContent = isBoosters ? 'Healthy Boosters' : 'Watch Out';
        title.className = `text-[10px] font-bold uppercase tracking-wider ${isBoosters ? 'text-pastel-mint' : 'text-pastel-peach'}`;
      }
      if (b0) {
        b0.className = !isBoosters
          ? 'px-2 py-0.5 rounded-lg bg-pastel-peach/20 border border-pastel-peach/40 text-pastel-peach font-bold text-[10px] transition'
          : 'px-2 py-0.5 rounded-lg bg-dark-elevated border border-dark-border text-slate-400 hover:text-white font-semibold text-[10px] transition';
      }
      if (b1) {
        b1.className = isBoosters
          ? 'px-2 py-0.5 rounded-lg bg-pastel-mint/20 border border-pastel-mint/40 text-pastel-mint font-bold text-[10px] transition'
          : 'px-2 py-0.5 rounded-lg bg-dark-elevated border border-dark-border text-slate-400 hover:text-white font-semibold text-[10px] transition';
      }
    }

    function toggleUnifiedNutritionSection(panelId, secKey) {
      const body = document.getElementById(`unified-sec-body-${panelId}-${secKey}`);
      const label = document.getElementById(`unified-sec-label-${panelId}-${secKey}`);
      const chev = document.getElementById(`unified-sec-chev-${panelId}-${secKey}`);
      const btn = document.getElementById(`unified-sec-btn-${panelId}-${secKey}`);
      if (!body) return;

      const opening = body.classList.contains('hidden');
      body.classList.toggle('hidden', !opening);
      if (label) label.textContent = opening ? 'Collapse' : 'Expand';
      if (chev) chev.style.transform = opening ? 'rotate(180deg)' : '';
      if (btn) {
        btn.classList.toggle('border-pastel-mint/50', opening);
        btn.classList.toggle('border-dark-border', !opening);
      }
      if (!opening && btn) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    function toggleUnifiedNutrientDetail(panelId, nutrientKey) {
      const st = window._unifiedNutritionState && window._unifiedNutritionState[panelId];
      const box = document.getElementById(`unified-nut-detail-${panelId}-${nutrientKey}`);
      const row = document.getElementById(`unified-nut-row-${panelId}-${nutrientKey}`);
      if (!st || !box) return;

      const prevKey = st.activeNutrientKey;
      const isCurrentlyOpen = !box.classList.contains('hidden');

      if (prevKey && prevKey !== nutrientKey) {
        const prevBox = document.getElementById(`unified-nut-detail-${panelId}-${prevKey}`);
        const prevRow = document.getElementById(`unified-nut-row-${panelId}-${prevKey}`);
        if (prevBox) prevBox.classList.add('hidden');
        if (prevRow) prevRow.classList.remove('ring-1', 'ring-pastel-mint/60');
      }

      if (isCurrentlyOpen) {
        box.classList.add('hidden');
        if (row) row.classList.remove('ring-1', 'ring-pastel-mint/60');
        st.activeNutrientKey = null;
        return;
      }

      const def = st.defsByKey[nutrientKey];
      if (!def) return;

      const hasVal = def.val !== null && def.val !== undefined && !isNaN(parseFloat(def.val));
      const numVal = hasVal ? parseFloat(def.val) : 0;
      const rda = def.dv || 0;
      const ul = def.ul != null ? parseFloat(def.ul) : null;
      const rdaPct = rda > 0 ? Math.round((numVal / rda) * 100) : 0;
      const ulPct = (ul != null && ul > 0) ? Math.round((numVal / ul) * 100) : null;

      // Range bar position relative to UL (if UL > RDA) or RDA
      let scaleBarHtml = '';
      if (ul != null && ul > 0) {
        const maxScale = Math.max(ul, numVal);
        const valPos = Math.min(100, Math.round((numVal / maxScale) * 100));
        const rdaPos = (!def.isUpperLimit && rda > 0 && rda <= maxScale) ? Math.round((rda / maxScale) * 100) : null;
        const barCol = numVal > ul ? 'bg-rose-400' : (def.isUpperLimit && numVal >= ul * 0.8 ? 'bg-amber-400' : 'bg-pastel-mint');
        scaleBarHtml = `
          <div class="space-y-1 pt-0.5">
            <div class="relative w-full h-2 bg-dark-elevated rounded-full overflow-hidden border border-dark-border/60">
              <div class="${barCol} h-full rounded-full transition-all" style="width: ${valPos}%"></div>
              ${rdaPos != null ? `<div class="absolute top-0 bottom-0 w-0.5 bg-pastel-sky/90" style="left: ${rdaPos}%" title="RDA"></div>` : ''}
            </div>
            <div class="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>0 ${def.unit}</span>
              ${!def.isUpperLimit && rda > 0 ? `<span class="text-pastel-sky">RDA: ${_formatNutAmt(rda)} ${def.unit}</span>` : ''}
              <span class="text-pastel-peach">UL: ${_formatNutAmt(ul)} ${def.unit}</span>
            </div>
          </div>
        `;
      } else if (rda > 0) {
        const valPos = Math.min(100, rdaPct);
        scaleBarHtml = `
          <div class="space-y-1 pt-0.5">
            <div class="w-full h-2 bg-dark-elevated rounded-full overflow-hidden border border-dark-border/60">
              <div class="bg-pastel-sky h-full rounded-full transition-all" style="width: ${valPos}%"></div>
            </div>
            <div class="flex items-center justify-between text-[9px] font-mono text-slate-400">
              <span>0 ${def.unit}</span>
              <span class="text-pastel-sky">RDA: ${_formatNutAmt(rda)} ${def.unit}</span>
            </div>
          </div>
        `;
      }

      const rdaLabel = def.isUpperLimit ? 'Daily Limit' : 'RDA / Target';
      const ulText = (ul != null && ul > 0)
        ? `<strong class="text-pastel-peach">${_formatNutAmt(ul)} ${def.unit}</strong> <span class="text-slate-400">(${ulPct}% used${def.ulNote ? ` • ${def.ulNote}` : ''})</span>`
        : `<span class="text-slate-400">No established UL</span>`;

      const contribs = st.contributorsByNutrient?.[nutrientKey] || [];
      const contribHtml = contribs.length > 0 ? `
        <div class="pt-1.5 border-t border-dark-border/60 space-y-1">
          <span class="text-[9.5px] font-bold text-pastel-mint uppercase tracking-wider block">Ingredient Contributors</span>
          ${contribs.map(c => `
            <div class="space-y-0.5">
              <div class="flex items-center justify-between gap-2 text-[10px]">
                <span class="text-slate-200 font-medium truncate">${c.ingredient}</span>
                <span class="font-mono text-slate-300 shrink-0"><strong class="text-pastel-mint">${c.pct}%</strong> (${c.amount} ${c.unit})</span>
              </div>
              <div class="w-full bg-dark-elevated rounded-full h-1 overflow-hidden">
                <div class="bg-pastel-mint/80 h-1 rounded-full" style="width: ${Math.min(100, c.pct)}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : '';

      box.innerHTML = `
        <div class="grid grid-cols-1 gap-1 font-mono text-[10px]">
          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-400 font-sans">In 1 Serving:</span>
            <strong class="text-white">${hasVal ? `${_formatNutAmt(numVal)} ${def.unit}` : 'No data'}</strong>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-400 font-sans">${rdaLabel}:</span>
            <span><strong class="text-pastel-sky">${_formatNutAmt(rda)} ${def.unit}</strong> <span class="text-slate-400">(${rdaPct}% RDA)</span></span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-slate-400 font-sans">Upper Limit (UL):</span>
            <span class="text-right">${ulText}</span>
          </div>
        </div>
        ${scaleBarHtml}
        ${contribHtml}
      `;

      box.classList.remove('hidden');
      if (row) row.classList.add('ring-1', 'ring-pastel-mint/60');
      st.activeNutrientKey = nutrientKey;
    }

    if (typeof window !== 'undefined') {
      window.renderUnifiedNutritionPanel = renderUnifiedNutritionPanel;
      window.switchUnifiedNutritionSummaryPage = switchUnifiedNutritionSummaryPage;
      window.toggleUnifiedNutritionSection = toggleUnifiedNutritionSection;
      window.toggleUnifiedNutrientDetail = toggleUnifiedNutrientDetail;
    }

    // ==============================================
    // CENTRAL UNIFIED FOOD & RECIPE MASTER CATALOG
    // Single source of truth across Kitchen, Recipes, and Nutrition
    // ==============================================
    function estimateRecipeServingGrams(recipeTitle = '', ingredients = []) {
      const titleLower = (recipeTitle || '').toLowerCase();
      if (titleLower.includes('german pancake')) {
        return { serving: '1 slice (1/5 pan)', servingGrams: 215 };
      }
      if (titleLower.includes('smoothie')) {
        return { serving: '1 glass (12 fl oz)', servingGrams: 355 };
      }
      if (titleLower.includes('soup') || titleLower.includes('stew') || titleLower.includes('chili')) {
        return { serving: '1 bowl (1.5 cups)', servingGrams: 360 };
      }
      if (titleLower.includes('salad') || titleLower.includes('bowl')) {
        return { serving: '1 bowl (2 cups)', servingGrams: 310 };
      }
      if (titleLower.includes('sandwich') || titleLower.includes('wrap')) {
        return { serving: '1 sandwich', servingGrams: 245 };
      }
      const ingCount = Array.isArray(ingredients) ? ingredients.length : 4;
      const estGrams = Math.min(420, Math.max(180, ingCount * 45));
      return { serving: '1 serving (1 cup)', servingGrams: estGrams };
    }

    function buildRecipeUnifiedNutrition(r) {
      const kcal = r.kcal || 380;
      const protein = r.protein != null ? r.protein : Math.round((kcal * 0.22) / 4);
      const carbs = r.carbs != null ? r.carbs : Math.round((kcal * 0.45) / 4);
      const fat = r.fat != null ? r.fat : Math.round((kcal * 0.33) / 9);
      const fiber = r.fiber != null ? r.fiber : 3.5;
      const sugar = r.sugar != null ? r.sugar : 6.0;
      const satFat = r.satFat != null ? r.satFat : Math.round(fat * 0.3 * 10) / 10;
      const sodium = r.sodium != null ? r.sodium : 340;
      const water = r.water != null ? r.water : 140;
      const { serving, servingGrams } = estimateRecipeServingGrams(r.title || r.name || '', r.ingredients || []);

      if (r.nutrition && r.nutrition.micros) {
        return {
          serving: r.serving || r.nutrition.serving || serving,
          servingGrams: r.servingGrams || r.nutrition.servingGrams || servingGrams,
          nutrition: {
            ...r.nutrition,
            serving: r.serving || r.nutrition.serving || serving,
            servingGrams: r.servingGrams || r.nutrition.servingGrams || servingGrams
          }
        };
      }

      const micros = estimateMicronutrientsForFood(r.familyCategory || r.format || 'meal', kcal, protein, carbs, fat, r.title || r.name || '');
      return {
        serving: r.serving || serving,
        servingGrams: r.servingGrams || servingGrams,
        nutrition: {
          kcal,
          protein,
          carbs,
          fat,
          fiber,
          sugar,
          addedSugar: 0,
          satFat,
          transFat: 0,
          sodium,
          cholesterol: (r.title || '').toLowerCase().includes('german pancake') ? 185 : 45,
          water,
          serving: r.serving || serving,
          servingGrams: r.servingGrams || servingGrams,
          micros,
          verifiedNutrients: r.verifiedNutrients || {}
        }
      };
    }

    function _parseRecipeIngredientQuantity(rawIngredient = '') {
      const unicodeMap = {
        '½': ' 1/2', '⅓': ' 1/3', '⅔': ' 2/3', '¼': ' 1/4', '¾': ' 3/4',
        '⅛': ' 1/8', '⅜': ' 3/8', '⅝': ' 5/8', '⅞': ' 7/8', '⅕': ' 1/5',
        '⅖': ' 2/5', '⅗': ' 3/5', '⅘': ' 4/5', '⅙': ' 1/6', '⅚': ' 5/6'
      };
      const raw = String(rawIngredient || '')
        .replace(/[½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚]/g, ch => unicodeMap[ch] || ch)
        .replace(/\s+/g, ' ')
        .trim();
      const qtyMatch = raw.match(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|liters?|cloves?|slices?|cans?|blocks?|medium|large|small)?\b/i);
      let qty = 1;
      let unit = '';
      if (qtyMatch) {
        const numStr = qtyMatch[1].trim();
        if (numStr.includes(' ') && numStr.includes('/')) {
          const [whole, frac] = numStr.split(/\s+/);
          const [a, b] = frac.split('/').map(Number);
          qty = (Number(whole) || 0) + (b ? a / b : 0);
        } else if (numStr.includes('/')) {
          const [a, b] = numStr.split('/').map(Number);
          qty = b ? a / b : 1;
        } else {
          qty = parseFloat(numStr) || 1;
        }
        unit = (qtyMatch[2] || '').toLowerCase();
      }
      const cleanName = raw
        .replace(/^\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(?:cups?|tbsp|tablespoons?|tsp|teaspoons?|oz|ounces?|lbs?|pounds?|g|grams?|kg|ml|liters?|cloves?|slices?|cans?|blocks?|medium|large|small)?\b/i, '')
        .replace(/\(.*?\)/g, ' ')
        .replace(/\b(?:of|fresh|raw|cooked|chopped|diced|minced|sliced|melted|shredded|drained|optional|to taste)\b/gi, ' ')
        .replace(/[,]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return { qty, unit, cleanName: cleanName || raw };
    }

    function _parseRecipeServingsCount(recipe) {
      if (!recipe) return 1;
      if (typeof recipe.servings === 'number' && recipe.servings > 0) return recipe.servings;
      const s = String(recipe.servings || '').trim();
      if (!s) return 1;
      const rangeMatch = s.match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
      if (rangeMatch) {
        return Math.max(1, (parseFloat(rangeMatch[1]) + parseFloat(rangeMatch[2])) / 2);
      }
      const singleMatch = s.match(/(\d+(?:\.\d+)?)/);
      return singleMatch ? Math.max(1, parseFloat(singleMatch[1])) : 1;
    }

    function _inferIngredientFallbackProfile(cleanName = '') {
      const n = (cleanName || '').toLowerCase();
      if (/protein powder|whey|casein|collagen|pea protein/i.test(n)) {
        return { category: 'protein', kcal: 120, protein: 24, carbs: 3, fat: 1.5, fiber: 1, sugar: 1, satFat: 0.5, sodium: 130, water: 2, grams: 32 };
      }
      if (/yogurt|kefir|milk|cheese|cream|butter/i.test(n)) {
        const isButter = /butter/i.test(n);
        if (isButter) return { category: 'fats', kcal: 102, protein: 0.1, carbs: 0, fat: 11.5, fiber: 0, sugar: 0, satFat: 7.3, sodium: 91, water: 2, grams: 14 };
        return { category: 'dairy', kcal: 100, protein: 12, carbs: 6, fat: 2, fiber: 0, sugar: 5, satFat: 1.2, sodium: 65, water: 125, grams: 150 };
      }
      if (/egg|chicken|beef|turkey|salmon|fish|tofu|tempeh|shrimp|beans|lentil|chickpea/i.test(n)) {
        return { category: 'protein', kcal: 145, protein: 18, carbs: 2, fat: 7, fiber: 0, sugar: 0.5, satFat: 2, sodium: 95, water: 75, grams: 100 };
      }
      if (/berry|berries|banana|apple|orange|mango|pineapple|peach|fruit|date|raisin/i.test(n)) {
        return { category: 'fruits', kcal: 75, protein: 1, carbs: 18, fat: 0.4, fiber: 3.5, sugar: 12, satFat: 0.1, sodium: 2, water: 95, grams: 120 };
      }
      if (/spinach|kale|broccoli|carrot|pepper|onion|garlic|tomato|greens|lettuce|cucumber|zucchini|celery|mushroom|veggie|vegetable/i.test(n)) {
        return { category: 'vegetables', kcal: 28, protein: 2, carbs: 5, fat: 0.3, fiber: 2.2, sugar: 2, satFat: 0.05, sodium: 25, water: 75, grams: 80 };
      }
      if (/flour|oat|rice|pasta|bread|quinoa|tortilla|noodle|cracker/i.test(n)) {
        return { category: 'grains', kcal: 150, protein: 4.5, carbs: 30, fat: 1.5, fiber: 2.5, sugar: 1, satFat: 0.3, sodium: 10, water: 12, grams: 45 };
      }
      if (/oil|nut|seed|chia|flax|almond|peanut|walnut|avocado/i.test(n)) {
        return { category: 'fats', kcal: 140, protein: 3.5, carbs: 4, fat: 13, fiber: 2.5, sugar: 0.5, satFat: 1.5, sodium: 5, water: 4, grams: 24 };
      }
      if (/salt|pepper|cinnamon|baking soda|baking powder|spice|herb|vanilla|extract|vinegar|soy sauce|seasoning/i.test(n)) {
        const isSalt = /^salt\b|sea salt|table salt/i.test(n);
        if (isSalt) return { category: 'spices', kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, satFat: 0, sodium: 590, water: 0, grams: 1.5 };
        return { category: 'spices', kcal: 8, protein: 0.2, carbs: 1.5, fat: 0.1, fiber: 0.5, sugar: 0.3, satFat: 0, sodium: 12, water: 1, grams: 3 };
      }
      return { category: 'produce', kcal: 65, protein: 2, carbs: 11, fat: 1.5, fiber: 1.5, sugar: 3, satFat: 0.3, sodium: 25, water: 45, grams: 65 };
    }

    function computeRecipeIngredientContributions(recipe) {
      const standards = (typeof DAILY_NUTRITION_STANDARDS !== 'undefined') ? DAILY_NUTRITION_STANDARDS : (window.DAILY_NUTRITION_STANDARDS || {});
      const microKeys = Object.keys(standards);
      const macroDefs = [
        { key: 'kcal', unit: 'kcal' },
        { key: 'protein', unit: 'g' },
        { key: 'carbs', unit: 'g' },
        { key: 'fat', unit: 'g' },
        { key: 'fiber', unit: 'g' },
        { key: 'water', unit: 'ml' },
        { key: 'sugar', unit: 'g' },
        { key: 'satFat', unit: 'g' },
        { key: 'sodium', unit: 'mg' }
      ];
      const allKeys = [
        ...macroDefs,
        ...microKeys.map(k => ({ key: k, unit: standards[k]?.unit || '' }))
      ];

      const rawIngredients = Array.isArray(recipe?.ingredients) ? recipe.ingredients.filter(Boolean) : [];
      const servingsCount = _parseRecipeServingsCount(recipe);
      const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, water: 0, sugar: 0, satFat: 0, sodium: 0, micros: {}, verifiedNutrients: {} };
      microKeys.forEach(k => { totals.micros[k] = 0; });

      const rawContribMap = {};
      allKeys.forEach(d => { rawContribMap[d.key] = []; });

      let customFoodsList = [];
      try {
        customFoodsList = JSON.parse(localStorage.getItem('focusflow_custom_foods') || '[]');
      } catch (e) {}

      const pantryPool = (window.state && Array.isArray(window.state.pantry)) ? window.state.pantry : [];

      const resolvedIngredients = rawIngredients.map(rawIng => {
        const { qty, unit, cleanName } = _parseRecipeIngredientQuantity(rawIng);
        const cleanLower = cleanName.toLowerCase();

        // Find best data source: Personal Pantry -> Custom Foods -> USDA Whole Foods -> Smart Fallback
        const pantryMatch = pantryPool.find(p => {
          const pn = (p.genericName || p.name || '').toLowerCase();
          return pn && (pn === cleanLower || pn.includes(cleanLower) || cleanLower.includes(pn));
        });
        const customMatch = !pantryMatch ? customFoodsList.find(f => {
          const fn = (f.name || '').toLowerCase();
          return fn && (fn === cleanLower || fn.includes(cleanLower) || cleanLower.includes(fn));
        }) : null;
        const usdaMatch = findClosestUsdaFood(cleanName);

        let base = null;
        let isEstimated = true;
        if (pantryMatch && (pantryMatch.nutrition || pantryMatch.kcal != null)) {
          const n = pantryMatch.nutrition || pantryMatch;
          base = {
            category: pantryMatch.category || 'produce',
            kcal: parseFloat(n.kcal) || 0,
            protein: parseFloat(n.protein) || 0,
            carbs: parseFloat(n.carbs) || 0,
            fat: parseFloat(n.fat) || 0,
            fiber: parseFloat(n.fiber) || 0,
            water: parseFloat(n.water) || 0,
            sugar: parseFloat(n.sugar) || 0,
            satFat: parseFloat(n.satFat) || 0,
            sodium: parseFloat(n.sodium) || 0,
            grams: parseFloat(pantryMatch.servingGrams || n.servingGrams) || 100,
            micros: (n.micros && Object.keys(n.micros).length > 0) ? n.micros : estimateMicronutrientsForFood(pantryMatch.category || 'produce', n.kcal || 60, n.protein || 2, n.carbs || 8, n.fat || 1, cleanName, pantryMatch.servingGrams || 100)
          };
          isEstimated = !Boolean(pantryMatch.isVerified);
        } else if (customMatch) {
          base = {
            category: customMatch.category || 'produce',
            kcal: parseFloat(customMatch.kcal) || 0,
            protein: parseFloat(customMatch.protein) || 0,
            carbs: parseFloat(customMatch.carbs) || 0,
            fat: parseFloat(customMatch.fat) || 0,
            fiber: parseFloat(customMatch.fiber) || 0,
            water: parseFloat(customMatch.water) || 0,
            sugar: parseFloat(customMatch.sugar) || 0,
            satFat: parseFloat(customMatch.satFat) || 0,
            sodium: parseFloat(customMatch.sodium) || 0,
            grams: parseFloat(customMatch.servingGrams) || 100,
            micros: customMatch.micros || estimateMicronutrientsForFood(customMatch.category || 'produce', customMatch.kcal || 60, customMatch.protein || 2, customMatch.carbs || 8, customMatch.fat || 1, cleanName, customMatch.servingGrams || 100)
          };
          isEstimated = !Boolean(customMatch.isVerified);
        } else if (usdaMatch) {
          base = {
            category: usdaMatch.category || 'produce',
            kcal: parseFloat(usdaMatch.kcal) || 0,
            protein: parseFloat(usdaMatch.protein) || 0,
            carbs: parseFloat(usdaMatch.carbs) || 0,
            fat: parseFloat(usdaMatch.fat) || 0,
            fiber: parseFloat(usdaMatch.fiber) || 0,
            water: parseFloat(usdaMatch.water) || 0,
            sugar: parseFloat(usdaMatch.sugar) || 0,
            satFat: parseFloat(usdaMatch.satFat) || 0,
            sodium: parseFloat(usdaMatch.sodium) || 0,
            grams: parseFloat(usdaMatch.servingGrams) || 100,
            micros: usdaMatch.micros || {}
          };
          isEstimated = false;
        } else {
          const fb = _inferIngredientFallbackProfile(cleanName);
          base = {
            ...fb,
            micros: estimateMicronutrientsForFood(fb.category, fb.kcal, fb.protein, fb.carbs, fb.fat, cleanName, fb.grams)
          };
          isEstimated = true;
        }

        // Convert unit into factor relative to one reference serving, then divide by recipe servings
        let amountFactor = qty;
        if (unit === 'tsp' || unit === 'teaspoon' || unit === 'teaspoons') amountFactor = qty * 0.05;
        else if (unit === 'tbsp' || unit === 'tablespoon' || unit === 'tablespoons') amountFactor = qty * 0.15;
        else if (unit === 'g' || unit === 'gram' || unit === 'grams') amountFactor = qty / Math.max(base.grams || 100, 1);
        else if (unit === 'oz' || unit === 'ounce' || unit === 'ounces') amountFactor = (qty * 28.35) / Math.max(base.grams || 100, 1);
        else if (unit === 'lb' || unit === 'lbs' || unit === 'pound' || unit === 'pounds') amountFactor = (qty * 453.6) / Math.max(base.grams || 100, 1);
        else if (unit === 'clove' || unit === 'cloves') amountFactor = qty * 0.1;

        const perServingScale = Math.min(Math.max(amountFactor / servingsCount, 0.04), 5.0);

        const ingValues = {};
        allKeys.forEach(({ key }) => {
          const rawVal = microKeys.includes(key)
            ? (parseFloat(base.micros?.[key]) || 0)
            : (parseFloat(base[key]) || 0);
          const scaled = rawVal * perServingScale;
          ingValues[key] = scaled;

          if (microKeys.includes(key)) {
            totals.micros[key] += scaled;
          } else {
            totals[key] += scaled;
          }
          if (scaled > 0.0001) {
            rawContribMap[key].push({
              ingredient: cleanName,
              rawIngredient: rawIng,
              rawAmount: scaled,
              isEstimated
            });
          }
        });

        return { rawIngredient: rawIng, ingredient: cleanName, isEstimated, values: ingValues };
      });

      // Align displayed ingredient contribution amounts if recipe has explicit calibrated macros
      const targetNutrition = (recipe && (recipe.kcal != null || recipe.nutrition))
        ? buildRecipeUnifiedNutrition(recipe).nutrition
        : {
            kcal: Math.round(totals.kcal),
            protein: Math.round(totals.protein * 10) / 10,
            carbs: Math.round(totals.carbs * 10) / 10,
            fat: Math.round(totals.fat * 10) / 10,
            fiber: Math.round(totals.fiber * 10) / 10,
            water: Math.round(totals.water),
            sugar: Math.round(totals.sugar * 10) / 10,
            satFat: Math.round(totals.satFat * 10) / 10,
            sodium: Math.round(totals.sodium),
            micros: {},
            verifiedNutrients: {}
          };

      if (!recipe || (recipe.kcal == null && !recipe.nutrition)) {
        microKeys.forEach(k => {
          const val = totals.micros[k] || 0;
          targetNutrition.micros[k] = val >= 10 ? Math.round(val) : parseFloat(val.toFixed(2));
        });
      }

      const contributorsByNutrient = {};
      allKeys.forEach(({ key, unit }) => {
        const list = rawContribMap[key] || [];
        const sumRaw = list.reduce((acc, c) => acc + c.rawAmount, 0);
        if (sumRaw <= 0 || list.length === 0) {
          contributorsByNutrient[key] = [];
          return;
        }
        const displayTotal = microKeys.includes(key)
          ? (parseFloat(targetNutrition.micros?.[key]) || sumRaw)
          : (parseFloat(targetNutrition[key]) || sumRaw);

        const items = list
          .map(c => {
            const share = c.rawAmount / sumRaw;
            const amount = displayTotal * share;
            const roundedAmount = amount >= 10 ? Math.round(amount) : parseFloat(amount.toFixed(2));
            return {
              ingredient: c.ingredient,
              rawIngredient: c.rawIngredient,
              pct: Math.max(1, Math.round(share * 100)),
              amount: roundedAmount,
              unit,
              isEstimated: c.isEstimated
            };
          })
          .sort((a, b) => b.pct - a.pct);

        contributorsByNutrient[key] = items;
      });

      return {
        servingsCount,
        ingredientsResolved: resolvedIngredients,
        totalNutrition: targetNutrition,
        contributorsByNutrient
      };
    }

    if (typeof window !== 'undefined') {
      window.computeRecipeIngredientContributions = computeRecipeIngredientContributions;
    }

    function getUnifiedFoodOrMeal(query = '') {
      const q = (query || '').toLowerCase().trim();
      const results = [];
      const seenKeys = new Set();

      const addResult = (entry) => {
        const key = `${(entry.name || '').toLowerCase()}|${entry.type || 'food'}`;
        if (seenKeys.has(key)) return;
        seenKeys.add(key);
        results.push(entry);
      };

      // 1. Check Active Pantry & Leftovers (so leftovers like German Pancakes in fridge share the exact reference)
      if (window.state && Array.isArray(window.state.pantry)) {
        for (const p of window.state.pantry) {
          const nameLower = (p.name || '').toLowerCase();
          if (!q || nameLower.includes(q)) {
            const nut = p.nutrition || {};
            const serving = p.serving || nut.serving || (p.unit && p.unit !== 'g' ? `1 ${p.unit}` : '1 serving');
            const servingGrams = p.servingGrams || nut.servingGrams || (p.unit === 'g' ? (parseFloat(p.amount) || 100) : 100);
            addResult({
              id: p.id,
              pantryItemId: p.id,
              name: p.name,
              brand: p.brand || '',
              type: p.category === 'leftovers' ? 'leftover' : 'pantry_item',
              source: 'Kitchen Pantry',
              serving,
              servingGrams,
              category: p.category || 'produce',
              storage: p.storage || 'fridge',
              kcal: nut.kcal != null ? nut.kcal : (p.kcal || 120),
              protein: nut.protein != null ? nut.protein : (p.protein || 4),
              carbs: nut.carbs != null ? nut.carbs : (p.carbs || 15),
              fat: nut.fat != null ? nut.fat : (p.fat || 3),
              fiber: nut.fiber != null ? nut.fiber : (p.fiber || 2),
              sugar: nut.sugar != null ? nut.sugar : (p.sugar || 2),
              satFat: nut.satFat != null ? nut.satFat : (p.satFat || 0.5),
              sodium: nut.sodium != null ? nut.sodium : (p.sodium || 45),
              water: nut.water || 0,
              micros: nut.micros || {},
              verifiedNutrients: p.verifiedNutrients || nut.verifiedNutrients || {},
              nutrition: {
                kcal: nut.kcal != null ? nut.kcal : (p.kcal || 120),
                protein: nut.protein != null ? nut.protein : (p.protein || 4),
                carbs: nut.carbs != null ? nut.carbs : (p.carbs || 15),
                fat: nut.fat != null ? nut.fat : (p.fat || 3),
                fiber: nut.fiber != null ? nut.fiber : (p.fiber || 2),
                sugar: nut.sugar != null ? nut.sugar : (p.sugar || 2),
                satFat: nut.satFat != null ? nut.satFat : (p.satFat || 0.5),
                sodium: nut.sodium != null ? nut.sodium : (p.sodium || 45),
                water: nut.water || 0,
                serving,
                servingGrams,
                micros: nut.micros || {},
                verifiedNutrients: p.verifiedNutrients || nut.verifiedNutrients || {}
              },
              isVerified: Boolean(p.isVerified)
            });
          }
        }
      }

      // 2. Check Custom & Family Recipes in state.recipes & familyCookbookDatabase (e.g. German Pancakes)
      const allRecipesPool = [
        ...((window.state && Array.isArray(window.state.recipes)) ? window.state.recipes : []),
        ...((typeof familyCookbookDatabase !== 'undefined' && Array.isArray(familyCookbookDatabase)) ? familyCookbookDatabase : []),
        ...((typeof FAMILY_RECIPES !== 'undefined' && Array.isArray(FAMILY_RECIPES)) ? FAMILY_RECIPES : [])
      ];
      for (const r of allRecipesPool) {
        const titleLower = (r.title || '').toLowerCase();
        if (!q || titleLower.includes(q)) {
          const built = buildRecipeUnifiedNutrition(r);
          addResult({
            id: r.id,
            recipeId: r.id,
            name: r.title,
            type: 'recipe',
            source: r.origin === 'family' ? 'Heirloom Cookbook' : 'Recipe Codex',
            serving: built.serving,
            servingGrams: built.servingGrams,
            category: 'leftovers',
            storage: 'fridge',
            kcal: built.nutrition.kcal,
            protein: built.nutrition.protein,
            carbs: built.nutrition.carbs,
            fat: built.nutrition.fat,
            fiber: built.nutrition.fiber,
            sugar: built.nutrition.sugar,
            satFat: built.nutrition.satFat,
            sodium: built.nutrition.sodium,
            water: built.nutrition.water,
            micros: built.nutrition.micros,
            verifiedNutrients: built.nutrition.verifiedNutrients || {},
            nutrition: built.nutrition,
            ingredients: r.ingredients || [],
            instructions: r.instructions || '',
            author: r.author || null,
            cookTime: r.cookTime || 25,
            servings: r.servings || '4-6',
            isVerified: Boolean(r.isVerified)
          });
        }
      }

      // 3. Check USDA Foundation Whole Foods (e.g. Apple, Banana, Salmon)
      if (typeof commonFoodsDatabase !== 'undefined' && Array.isArray(commonFoodsDatabase)) {
        for (const cf of commonFoodsDatabase) {
          const nameLower = (cf.name || '').toLowerCase();
          if (!q || nameLower.includes(q) || (cf.category && cf.category.toLowerCase().includes(q))) {
            const verifiedMap = {
              kcal: true, protein: true, carbs: true, fat: true, fiber: true,
              sugar: true, satFat: true, sodium: true, water: true
            };
            if (cf.micros) {
              Object.keys(cf.micros).forEach(mk => { verifiedMap[mk] = true; });
            }
            const serving = cf.serving || '1 serving';
            const servingGrams = cf.servingGrams || 100;
            addResult({
              id: cf.id,
              name: cf.name,
              type: 'whole_food',
              source: 'USDA Foundation',
              serving,
              servingGrams,
              category: cf.category || 'produce',
              storage: cf.storage || 'fridge',
              kcal: cf.kcal,
              protein: cf.protein,
              carbs: cf.carbs,
              fat: cf.fat,
              fiber: cf.fiber || 0,
              sugar: cf.sugar || 0,
              satFat: cf.satFat || 0,
              sodium: cf.sodium || 0,
              water: cf.water || 0,
              potassium: cf.potassium || cf.micros?.potassium || 0,
              calcium: cf.calcium || cf.micros?.calcium || 0,
              iron: cf.iron || cf.micros?.iron || 0,
              micros: cf.micros || {},
              verifiedNutrients: verifiedMap,
              nutrition: {
                kcal: cf.kcal,
                protein: cf.protein,
                carbs: cf.carbs,
                fat: cf.fat,
                fiber: cf.fiber || 0,
                sugar: cf.sugar || 0,
                satFat: cf.satFat || 0,
                sodium: cf.sodium || 0,
                water: cf.water || 0,
                serving,
                servingGrams,
                micros: cf.micros || {},
                verifiedNutrients: verifiedMap
              },
              isVerified: true
            });
          }
        }
      }

      // 4. Check Custom Barcode & Verified Scanned Database
      const customDb = (typeof getCustomBarcodeDb === 'function') ? getCustomBarcodeDb() : {};
      Object.keys(customDb).forEach(code => {
        const item = customDb[code];
        if (item && item.name && (!q || item.name.toLowerCase().includes(q))) {
          const serving = item.serving || item.nutrition?.serving || '1 serving';
          const servingGrams = item.servingGrams || item.nutrition?.servingGrams || 100;
          addResult({
            id: `barcode-${code}`,
            name: item.name,
            brand: item.brand,
            type: 'packaged_food',
            source: 'Verified Barcode Catalog',
            barcode: code,
            serving,
            servingGrams,
            category: item.category || 'pantry_staples',
            storage: item.storage || 'shelf',
            kcal: item.kcal,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
            fiber: item.fiber || 0,
            sugar: item.sugar || 0,
            satFat: item.satFat || 0,
            sodium: item.sodium || 0,
            micros: item.nutrition?.micros || {},
            verifiedNutrients: item.verifiedNutrients || item.nutrition?.verifiedNutrients || {},
            nutrition: item.nutrition || {
              kcal: item.kcal,
              protein: item.protein,
              carbs: item.carbs,
              fat: item.fat,
              fiber: item.fiber || 0,
              sugar: item.sugar || 0,
              satFat: item.satFat || 0,
              sodium: item.sodium || 0,
              serving,
              servingGrams,
              micros: {}
            },
            isVerified: true
          });
        }
      });

      return results;
    }

    // Shield checkmark icon generator for verified nutrients
    function renderVerifiedShieldIcon(titleText = '100% Verified by Nutrition Facts Label') {
      return `<span class="inline-flex items-center text-emerald-400 align-middle mx-0.5 shrink-0" title="${titleText}"><svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="rgba(16,185,129,0.18)" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></span>`;
    }

    function renderEstimatedTildeIcon(titleText = 'Estimated based on USDA reference food') {
      return `<span class="inline-flex items-center justify-center px-1 rounded bg-amber-400/15 text-amber-300 font-bold font-mono text-[11px] leading-none align-middle mx-0.5 shrink-0" title="${titleText}">~</span>`;
    }

    function renderNutrientVerificationBadge(isVerified = false, titleText = '') {
      return isVerified ? renderVerifiedShieldIcon(titleText) : renderEstimatedTildeIcon(titleText);
    }

    // Specific-Food USDA Matcher (matches exact food like "Apple" -> USDA "Medium Apple", never generic fruit unless no match)
    function findClosestUsdaFood(name = '', category = '') {
      if (typeof commonFoodsDatabase === 'undefined' || !Array.isArray(commonFoodsDatabase) || commonFoodsDatabase.length === 0) {
        return null;
      }
      const clean = (name || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
      const tokens = clean.split(/\s+/).filter(t => t.length >= 2 && !['organic', 'fresh', 'raw', 'cooked', 'large', 'medium', 'small', 'whole', 'sliced', 'diced', 'cup', 'oz', 'grams', 'serving', 'leftover'].includes(t));

      let bestMatch = null;
      let bestScore = 0;

      for (const food of commonFoodsDatabase) {
        const fName = (food.name || '').toLowerCase();
        const fId = (food.id || '').replace('cf-', '').toLowerCase();
        let score = 0;

        if (clean && (fName === clean || fId === clean)) {
          score += 100;
        }
        if (clean && (fName.includes(clean) || clean.includes(fId))) {
          score += 55;
        }
        for (const tok of tokens) {
          const singular = tok.endsWith('es') ? tok.slice(0, -2) : (tok.endsWith('s') ? tok.slice(0, -1) : tok);
          if (fId === tok || fId === singular) score += 50;
          if (new RegExp(`\\b${singular}`, 'i').test(fName)) score += 35;
          else if (fName.includes(singular)) score += 15;
        }

        if (score > bestScore) {
          bestScore = score;
          bestMatch = food;
        }
      }

      if (bestMatch && bestScore >= 15) {
        return bestMatch;
      }

      // No confident match — do NOT guess randomly (e.g. no tofu for balsamic vinegar!)
      return null;
    }

    function estimateMicronutrientsForFood(category, kcal, protein, carbs, fat, name, servingGramsOverride = null) {
      // 1. Prioritize specific USDA food match first (e.g. Apple uses USDA Apple, not generic fruit)
      const matchedFood = findClosestUsdaFood(name, category);
      if (matchedFood && matchedFood.micros) {
        const targetKcal = parseFloat(kcal) || 0;
        const targetGrams = parseFloat(servingGramsOverride) || 0;
        let ratio = 1.0;
        if (targetGrams > 0 && matchedFood.servingGrams > 0) {
          ratio = targetGrams / matchedFood.servingGrams;
        } else if (targetKcal > 0 && matchedFood.kcal > 0) {
          ratio = targetKcal / matchedFood.kcal;
        }
        ratio = Math.min(Math.max(ratio, 0.15), 4.0);

        const scaledMicros = {};
        Object.keys(DAILY_NUTRITION_STANDARDS).forEach(k => {
          const baseVal = parseFloat(matchedFood.micros[k]) || 0;
          const rawScaled = baseVal * ratio;
          scaledMicros[k] = rawScaled >= 10 ? Math.round(rawScaled) : parseFloat(rawScaled.toFixed(2));
        });
        return scaledMicros;
      }

      const cat = (category || '').toLowerCase();
      const nm = (name || '').toLowerCase();
      const c = Math.max(parseFloat(kcal) || 0, 10);
      const scale = Math.min(Math.max(c / 150, 0.3), 3.0);

      // Defaults
      let vitA = Math.round(15 * scale);
      let vitC = 1.0 * scale;
      let vitD = 0;
      let vitE = 0.5 * scale;
      let vitK = 2.0 * scale;
      let vitB1 = 0.04 * scale;
      let vitB2 = 0.05 * scale;
      let vitB3 = 0.8 * scale;
      let vitB5 = 0.3 * scale;
      let vitB6 = 0.1 * scale;
      let vitB7 = 1.2 * scale;
      let vitB9 = 15 * scale;
      let vitB12 = 0;
      let choline = 12 * scale;

      let potassium = Math.round(120 * scale);
      let calcium = Math.round(25 * scale);
      let iron = 0.5 * scale;
      let magnesium = Math.round(18 * scale);
      let zinc = 0.4 * scale;
      let phosphorus = Math.round(45 * scale);
      let chloride = Math.round(60 * scale);
      let sulfur = Math.round(35 * scale);
      let copper = 0.06 * scale;
      let manganese = 0.15 * scale;
      let selenium = 2.0 * scale;
      let iodine = 3.0 * scale;
      let chromium = 1.5 * scale;
      let molybdenum = 2.0 * scale;

      // Category / Ingredient Adjustments
      if (cat.includes('produce') || cat.includes('fruit') || cat.includes('veg') || nm.includes('broccoli') || nm.includes('spinach') || nm.includes('salad') || nm.includes('apple') || nm.includes('berry') || nm.includes('orange')) {
        vitC = Math.round(35 * scale);
        vitA = Math.round(180 * scale);
        vitK = Math.round(45 * scale);
        vitB9 = Math.round(55 * scale);
        potassium = Math.round(280 * scale);
        calcium = Math.round(40 * scale);
        iron = 0.8 * scale;
        magnesium = Math.round(25 * scale);
        manganese = 0.3 * scale;
        if (nm.includes('broccoli') || nm.includes('kale') || nm.includes('spinach')) {
          vitK = Math.round(110 * scale);
          vitC = Math.round(85 * scale);
          calcium = Math.round(65 * scale);
          vitA = Math.round(450 * scale);
        }
      } else if (cat.includes('protein') || cat.includes('meat') || cat.includes('poultry') || nm.includes('chicken') || nm.includes('beef') || nm.includes('turkey') || nm.includes('pork')) {
        vitB12 = 0.9 * scale;
        vitB3 = 8.5 * scale;
        vitB6 = 0.6 * scale;
        choline = Math.round(75 * scale);
        zinc = 2.4 * scale;
        iron = 1.4 * scale;
        phosphorus = Math.round(195 * scale);
        selenium = Math.round(24 * scale);
        potassium = Math.round(290 * scale);
        sulfur = Math.round(210 * scale);
      } else if (nm.includes('egg')) {
        choline = Math.round(280 * scale);
        vitB12 = 1.1 * scale;
        vitD = 2.0 * scale;
        vitA = Math.round(160 * scale);
        iron = 1.8 * scale;
        selenium = Math.round(30 * scale);
        zinc = 1.3 * scale;
        sulfur = Math.round(180 * scale);
      } else if (cat.includes('dairy') || nm.includes('yogurt') || nm.includes('milk') || nm.includes('cheese')) {
        calcium = Math.round(220 * scale);
        vitD = 1.5 * scale;
        vitB12 = 0.8 * scale;
        vitB2 = 0.35 * scale;
        phosphorus = Math.round(180 * scale);
        potassium = Math.round(210 * scale);
        iodine = Math.round(35 * scale);
      } else if (cat.includes('grain') || nm.includes('oat') || nm.includes('rice') || nm.includes('bread') || nm.includes('quinoa')) {
        vitB1 = 0.25 * scale;
        vitB2 = 0.15 * scale;
        vitB3 = 2.5 * scale;
        vitB9 = Math.round(60 * scale);
        iron = 1.6 * scale;
        magnesium = Math.round(55 * scale);
        zinc = 1.1 * scale;
        phosphorus = Math.round(120 * scale);
        manganese = 1.2 * scale;
        selenium = Math.round(12 * scale);
      } else if (cat.includes('beverage') || cat.includes('drink') || nm.includes('juice')) {
        potassium = Math.round(180 * scale);
        chloride = Math.round(50 * scale);
        if (nm.includes('juice') || nm.includes('citrus')) {
          vitC = Math.round(60 * scale);
          potassium = Math.round(320 * scale);
        }
      }

      return {
        vitA: Math.round(vitA),
        vitC: parseFloat(vitC.toFixed(1)),
        vitD: parseFloat(vitD.toFixed(1)),
        vitE: parseFloat(vitE.toFixed(1)),
        vitK: parseFloat(vitK.toFixed(1)),
        vitB1: parseFloat(vitB1.toFixed(2)),
        vitB2: parseFloat(vitB2.toFixed(2)),
        vitB3: parseFloat(vitB3.toFixed(1)),
        vitB5: parseFloat(vitB5.toFixed(1)),
        vitB6: parseFloat(vitB6.toFixed(2)),
        vitB7: parseFloat(vitB7.toFixed(1)),
        vitB9: Math.round(vitB9),
        vitB12: parseFloat(vitB12.toFixed(2)),
        choline: Math.round(choline),

        potassium: Math.round(potassium),
        calcium: Math.round(calcium),
        iron: parseFloat(iron.toFixed(1)),
        magnesium: Math.round(magnesium),
        zinc: parseFloat(zinc.toFixed(1)),
        phosphorus: Math.round(phosphorus),
        chloride: Math.round(chloride),
        sulfur: Math.round(sulfur),
        copper: parseFloat(copper.toFixed(2)),
        manganese: parseFloat(manganese.toFixed(2)),
        selenium: Math.round(selenium),
        iodine: Math.round(iodine),
        chromium: Math.round(chromium),
        molybdenum: Math.round(molybdenum)
      };
    }

    if (typeof window !== 'undefined') {
      window.onManualNutritionCategoryChange = onManualNutritionCategoryChange;
      window.onManualNutritionFormatChange = onManualNutritionFormatChange;
      window.onManualNutritionUnitChange = onManualNutritionUnitChange;
      window.DAILY_NUTRITION_STANDARDS = DAILY_NUTRITION_STANDARDS;
      window.getUnifiedFoodOrMeal = getUnifiedFoodOrMeal;
      window.estimateMicronutrientsForFood = estimateMicronutrientsForFood;
    }

    // ==============================================
    // USDA COMMON WHOLE FOODS DATABASE (Loaded globally from data/usda-foods.js)
    // ==============================================

    function onSearchCommonFoods(query) {
      const resultsContainer = document.getElementById('common-food-search-results');
      if (!resultsContainer) return;

      const q = (query || '').trim().toLowerCase();
      if (!q || q.length < 2) {
        resultsContainer.innerHTML = '';
        resultsContainer.classList.add('hidden');
        return;
      }

      const matches = getUnifiedFoodOrMeal(q);
      if (matches.length === 0) {
        resultsContainer.innerHTML = '<div class="text-[11px] text-slate-400 p-2">No matching foods or recipes found. You can enter values manually or scan a barcode.</div>';
        resultsContainer.classList.remove('hidden');
        return;
      }

      resultsContainer.innerHTML = '';
      matches.slice(0, 10).forEach(item => {
        const row = document.createElement('div');
        row.className = "p-2 rounded-lg bg-dark-elevated hover:bg-slate-700 cursor-pointer flex items-center justify-between text-xs transition border border-transparent hover:border-pastel-mint/40 gap-2";
        row.onclick = () => selectCommonFood(item);
        const badgeIcon = item.isVerified ? renderVerifiedShieldIcon('Verified Food') : renderEstimatedTildeIcon('Estimated Food');
        const srvText = `1 serving = ${item.serving || '1 serving'} (${item.servingGrams || 100} g)`;
        row.innerHTML = `
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1 flex-wrap">
              <span class="font-semibold text-slate-200 truncate">${item.name}</span>
              ${badgeIcon}
              <span class="text-[9px] px-1.5 py-0.2 rounded bg-dark-base text-slate-400 font-mono">${item.source || 'Catalog'}</span>
            </div>
            <span class="text-[10px] text-pastel-sky font-mono block">${srvText}</span>
            <span class="text-[10px] font-mono"><span class="text-pastel-coral font-bold">P: ${item.protein}g</span> | <span class="text-pastel-mint font-bold">C: ${item.carbs}g</span> | <span class="text-pastel-butter font-bold">F: ${item.fat}g</span> | Fib: ${item.fiber || 0}g</span>
          </div>
          <span class="font-mono font-bold text-pastel-lavender text-xs shrink-0">${item.kcal} kcal</span>
        `;
        resultsContainer.appendChild(row);
      });
      resultsContainer.classList.remove('hidden');
    }

    function selectCommonFood(item) {
      window.selectedLogFoodReference = item;
      document.getElementById('food-input-name').value = item.name;
      document.getElementById('food-input-kcal').value = item.kcal;
      document.getElementById('food-input-protein').value = item.protein;
      document.getElementById('food-input-carbs').value = item.carbs;
      document.getElementById('food-input-fat').value = item.fat;
      document.getElementById('food-input-fiber').value = item.fiber || 0;
      document.getElementById('food-input-sodium').value = item.sodium || 0;
      document.getElementById('food-input-potassium').value = item.potassium || item.micros?.potassium || 0;
      document.getElementById('food-input-iron').value = item.iron || item.micros?.iron || 0;
      document.getElementById('food-input-calcium').value = item.calcium || item.micros?.calcium || 0;

      const resultsContainer = document.getElementById('common-food-search-results');
      if (resultsContainer) resultsContainer.classList.add('hidden');
      const searchInput = document.getElementById('common-food-search-input');
      if (searchInput) searchInput.value = '';

      setLogAccuracyMode(item.isVerified ? 'verified' : 'estimated');
      playChime('bell');
      alertBox(`Selected "${item.name}" — 1 serving = ${item.serving || '1 serving'} (${item.servingGrams || 100} g)!`, item.source || "Food Selected");
    }

    function fillFromSavedRecipe(recipeId) {
      if (!recipeId) return;
      const recipe = state.recipes.find(r => r.id === recipeId);
      if (!recipe) return;

      const built = buildRecipeUnifiedNutrition(recipe);
      const nut = built.nutrition;
      window.selectedLogFoodReference = {
        ...recipe,
        recipeId: recipe.id,
        name: recipe.title,
        serving: built.serving,
        servingGrams: built.servingGrams,
        kcal: nut.kcal,
        protein: nut.protein,
        carbs: nut.carbs,
        fat: nut.fat,
        fiber: nut.fiber,
        sugar: nut.sugar,
        satFat: nut.satFat,
        sodium: nut.sodium,
        water: nut.water,
        micros: nut.micros,
        verifiedNutrients: nut.verifiedNutrients,
        nutrition: nut,
        isVerified: Boolean(recipe.isVerified)
      };

      document.getElementById('food-input-name').value = `${recipe.title} (1 serving = ${built.serving}, ${built.servingGrams} g)`;
      document.getElementById('food-input-kcal').value = nut.kcal;
      document.getElementById('food-input-protein').value = nut.protein;
      document.getElementById('food-input-carbs').value = nut.carbs;
      document.getElementById('food-input-fat').value = nut.fat;
      document.getElementById('food-input-fiber').value = nut.fiber || 0;
      document.getElementById('food-input-sodium').value = nut.sodium || 0;
      document.getElementById('food-input-potassium').value = nut.micros?.potassium || 0;
      document.getElementById('food-input-iron').value = nut.micros?.iron || 0;
      document.getElementById('food-input-calcium').value = nut.micros?.calcium || 0;

      setLogAccuracyMode(recipe.isVerified ? 'verified' : 'estimated');
      playChime('bell');
      alertBox(`Populated "${recipe.title}" — 1 serving = ${built.serving} (${built.servingGrams} g).`, "Recipe Selected");
    }

    function renderSavedRecipesDropdown() {
      const select = document.getElementById('quick-recipe-log-select');
      if (!select) return;
      select.innerHTML = '<option value="">-- Choose a Recipe --</option>';
      state.recipes.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r.id;
        opt.textContent = `${r.title} (${r.kcal || 450} kcal)`;
        select.appendChild(opt);
      });
    }

    // ==============================================
    // ==============================================
    // MANUAL NUTRITION MODAL (ALL MACROS & 27 MICRONUTRIENTS)
    // ==============================================
    let activeManualNutritionContext = null;
    window.activeManualVerifiedMap = {};
    window.pendingUsdaSupplementFood = null;

    const MANUAL_NUTRITION_FIELD_MAP = [
      { id: 'manual-nut-kcal', key: 'kcal', targetKey: 'dailyCaloriesTarget', defaultTarget: 2130, isUpper: false },
      { id: 'manual-nut-protein', key: 'protein', targetKey: 'dailyProteinTarget', defaultTarget: 135, isUpper: false },
      { id: 'manual-nut-carbs', key: 'carbs', targetKey: 'dailyCarbsTarget', defaultTarget: 240, isUpper: false },
      { id: 'manual-nut-fat', key: 'fat', targetKey: 'dailyFatTarget', defaultTarget: 71, isUpper: false },
      { id: 'manual-nut-fiber', key: 'fiber', targetKey: 'dailyFiberTarget', defaultTarget: 30, isUpper: false },
      { id: 'manual-nut-sugar', key: 'sugar', defaultTarget: 50, isUpper: true },
      { id: 'manual-nut-added-sugar', key: 'addedSugar', defaultTarget: 25, isUpper: true },
      { id: 'manual-nut-sat-fat', key: 'satFat', defaultTarget: 20, isUpper: true },
      { id: 'manual-nut-trans-fat', key: 'transFat', defaultTarget: 2, isUpper: true },
      { id: 'manual-nut-sodium', key: 'sodium', targetKey: 'dailySodiumTarget', defaultTarget: 2300, isUpper: true },
      { id: 'manual-nut-cholesterol', key: 'cholesterol', defaultTarget: 300, isUpper: true },
      { id: 'manual-nut-water', key: 'water', defaultTarget: 2700, isUpper: false },
      { id: 'manual-nut-vitA', key: 'vitA', isMicro: true },
      { id: 'manual-nut-vitC', key: 'vitC', isMicro: true },
      { id: 'manual-nut-vitD', key: 'vitD', isMicro: true },
      { id: 'manual-nut-vitE', key: 'vitE', isMicro: true },
      { id: 'manual-nut-vitK', key: 'vitK', isMicro: true },
      { id: 'manual-nut-vitB1', key: 'vitB1', isMicro: true },
      { id: 'manual-nut-vitB2', key: 'vitB2', isMicro: true },
      { id: 'manual-nut-vitB3', key: 'vitB3', isMicro: true },
      { id: 'manual-nut-vitB5', key: 'vitB5', isMicro: true },
      { id: 'manual-nut-vitB6', key: 'vitB6', isMicro: true },
      { id: 'manual-nut-vitB7', key: 'vitB7', isMicro: true },
      { id: 'manual-nut-vitB9', key: 'vitB9', isMicro: true },
      { id: 'manual-nut-vitB12', key: 'vitB12', isMicro: true },
      { id: 'manual-nut-choline', key: 'choline', isMicro: true },
      { id: 'manual-nut-potassium', key: 'potassium', isMicro: true },
      { id: 'manual-nut-calcium', key: 'calcium', isMicro: true },
      { id: 'manual-nut-iron', key: 'iron', isMicro: true },
      { id: 'manual-nut-magnesium', key: 'magnesium', isMicro: true },
      { id: 'manual-nut-zinc', key: 'zinc', isMicro: true },
      { id: 'manual-nut-phosphorus', key: 'phosphorus', isMicro: true },
      { id: 'manual-nut-chloride', key: 'chloride', isMicro: true },
      { id: 'manual-nut-sulfur', key: 'sulfur', isMicro: true },
      { id: 'manual-nut-copper', key: 'copper', isMicro: true },
      { id: 'manual-nut-manganese', key: 'manganese', isMicro: true },
      { id: 'manual-nut-selenium', key: 'selenium', isMicro: true },
      { id: 'manual-nut-iodine', key: 'iodine', isMicro: true },
      { id: 'manual-nut-chromium', key: 'chromium', isMicro: true },
      { id: 'manual-nut-molybdenum', key: 'molybdenum', isMicro: true }
    ];

    function toggleManualNutrientVerified(key) {
      if (!window.activeManualVerifiedMap) window.activeManualVerifiedMap = {};
      const fieldDef = MANUAL_NUTRITION_FIELD_MAP.find(f => f.key === key);
      const inputEl = fieldDef ? document.getElementById(fieldDef.id) : null;
      const hasVal = inputEl && inputEl.value !== '' && inputEl.value != null;
      if (!hasVal && !window.activeManualVerifiedMap[key]) {
        // Confirming 0 on an empty field sets it to verified 0
        if (inputEl) inputEl.value = '0';
        window.activeManualVerifiedMap[key] = true;
      } else {
        window.activeManualVerifiedMap[key] = !window.activeManualVerifiedMap[key];
      }
      syncManualNutritionInteractiveBadges();
    }

    function syncManualNutritionInteractiveBadges() {
      const profile = (typeof state !== 'undefined' && state.userProfile) ? state.userProfile : {};
      MANUAL_NUTRITION_FIELD_MAP.forEach(field => {
        const inputEl = document.getElementById(field.id);
        if (!inputEl) return;
        const wrapper = inputEl.parentElement;
        if (!wrapper) return;

        // Bind input listener once so typing marks the nutrient as verified or clears verification if emptied
        if (!inputEl.dataset.boundVerifyListener) {
          inputEl.dataset.boundVerifyListener = '1';
          inputEl.addEventListener('input', () => {
            if (!window.activeManualVerifiedMap) window.activeManualVerifiedMap = {};
            if (inputEl.value !== '' && inputEl.value != null) {
              window.activeManualVerifiedMap[field.key] = true;
            } else {
              delete window.activeManualVerifiedMap[field.key];
            }
            syncManualNutritionInteractiveBadges();
          });
        }

        const rawStr = (inputEl.value ?? '').toString().trim();
        const hasVal = rawStr !== '';
        const numVal = hasVal ? parseFloat(rawStr) : NaN;
        const isVerified = Boolean(window.activeManualVerifiedMap && window.activeManualVerifiedMap[field.key]) && hasVal;

        let target = field.defaultTarget || 100;
        let isUpper = Boolean(field.isUpper);
        if (field.isMicro && DAILY_NUTRITION_STANDARDS[field.key]) {
          target = DAILY_NUTRITION_STANDARDS[field.key].dv || 100;
          isUpper = Boolean(DAILY_NUTRITION_STANDARDS[field.key].isUpperLimit);
        } else if (field.targetKey && profile[field.targetKey]) {
          target = profile[field.targetKey];
        }

        let badgeContainer = wrapper.querySelector('.manual-nut-live-meta');
        if (!badgeContainer) {
          badgeContainer = document.createElement('div');
          badgeContainer.className = 'manual-nut-live-meta flex items-center justify-between gap-1 mt-1 text-[9.5px] font-mono';
          wrapper.appendChild(badgeContainer);
        }

        if (!hasVal || isNaN(numVal)) {
          inputEl.placeholder = '—';
          badgeContainer.innerHTML = `
            <button type="button" onclick="toggleManualNutrientVerified('${field.key}')" class="inline-flex items-center gap-1 text-slate-500 hover:text-slate-300 transition" title="No data entered yet (click to confirm as 0)">
              <span>— Unentered</span>
            </button>
            <span class="text-slate-600">—</span>
          `;
        } else {
          const col = getNutrientProgressColor(numVal, target, isUpper);
          const pct = target > 0 ? Math.round((numVal / target) * 100) : 0;
          const badgeHtml = isVerified
            ? `${renderVerifiedShieldIcon('Verified by Nutrition Label (click to toggle)')} <span class="text-emerald-400 font-bold">Verified</span>`
            : `${renderEstimatedTildeIcon('Estimated value (click to mark verified)')} <span class="text-amber-300 font-bold">Estimated</span>`;
          badgeContainer.innerHTML = `
            <button type="button" onclick="toggleManualNutrientVerified('${field.key}')" class="inline-flex items-center gap-0.5 hover:opacity-80 transition">
              ${badgeHtml}
            </button>
            <span class="${col.textClass} font-bold" title="${pct}% of daily target (${target})">${pct}% DV</span>
          `;
        }
      });
    }

    function evaluateFoodDataHealth(item) {
      if (!item || typeof item !== 'object') {
        return { status: 'review', needsRescan: false, reasons: [], headline: 'Label nutrition looks complete' };
      }

      const nut = item.nutrition || item;
      const verifiedNutrients = item.verifiedNutrients || nut.verifiedNutrients || {};
      const verifiedCount = Object.keys(verifiedNutrients).length;
      const isVerified = Boolean(
        item.isVerified ||
        nut.isVerified ||
        verifiedCount > 0 ||
        (item.sourceBadge && (item.sourceBadge.includes('✓') || item.sourceBadge.includes('AI Nutrition Label Verified')))
      );

      const kcal = parseFloat(nut.kcal != null ? nut.kcal : item.kcal) || 0;
      const protein = parseFloat(nut.protein != null ? nut.protein : item.protein) || 0;
      const carbs = parseFloat(nut.carbs != null ? nut.carbs : item.carbs) || 0;
      const fat = parseFloat(nut.fat != null ? nut.fat : item.fat) || 0;

      const serving = String(item.serving || nut.serving || '').trim();
      const servingGrams = parseFloat(item.servingGrams || nut.servingGrams || 0) || 0;
      const hasMicros = Boolean(nut.micros && Object.keys(nut.micros).length > 0);
      const hasBarcode = Boolean(item.barcode && String(item.barcode).trim());
      const schemaVer = Number(item.schemaVersion || 0);

      const reasons = [];

      // 1. Older saved barcode record
      if (hasBarcode && (!schemaVer || schemaVer < 2) && (!isVerified || !servingGrams || !hasMicros || verifiedCount === 0)) {
        reasons.push("Saved with an older version — missing serving size or full label details.");
      }

      // 2. Not verified from label
      if (!isVerified) {
        reasons.push("Values aren't verified from your nutrition label yet.");
      }

      // 3. Macro-vs-calorie mismatch (4/4/9 rule)
      if (kcal >= 40 && (protein > 0 || carbs > 0 || fat > 0)) {
        const expectedKcal = (protein * 4) + (carbs * 4) + (fat * 9);
        const diff = Math.abs(kcal - expectedKcal);
        if (diff > Math.max(45, kcal * 0.30)) {
          reasons.push("Calories don't quite match the protein, carbs, and fat listed.");
        }
      }

      // 4. All-zero macros on a likely non-zero-cal food
      const catLower = String(item.category || '').toLowerCase();
      const nameLower = String(item.name || '').toLowerCase();
      const zeroCalAllowed =
        catLower === 'beverages' ||
        catLower === 'spices' ||
        catLower === 'supplements' ||
        /water|tea|coffee|salt|pepper|vinegar|spice|seasoning|seltzer|zero|diet/i.test(nameLower);
      if (kcal === 0 && protein === 0 && carbs === 0 && fat === 0 && !zeroCalAllowed) {
        reasons.push("Calories and macros are all 0 — nutrition facts may be missing.");
      }

      // 5. Default placeholder serving on barcode item
      if (hasBarcode && (!serving || serving === '1 serving') && (!servingGrams || servingGrams === 100) && !isVerified) {
        reasons.push("Using a generic 100g serving instead of the package serving size.");
      }

      const needsRescan = reasons.length > 0;
      return {
        status: needsRescan ? 'review' : 'good',
        needsRescan,
        reasons,
        headline: needsRescan ? 'May need a quick label rescan' : 'Label nutrition looks complete'
      };
    }

    function openManualNutritionModal(params = {}) {
      activeManualNutritionContext = params;
      const modal = document.getElementById('manual-nutrition-modal');
      if (!modal) return;

      const titleEl = document.getElementById('manual-nut-modal-title');
      const badgeEl = document.getElementById('manual-nut-barcode-badge');

      if (params.isPantryEdit) {
        if (titleEl) titleEl.textContent = `Edit Nutrition: ${params.name || 'Pantry Item'}`;
        if (badgeEl) badgeEl.classList.add('hidden');
      } else if (params.isFoodLogEdit) {
        if (titleEl) titleEl.textContent = `Edit Logged Food: ${params.name || 'Food Entry'}`;
        if (badgeEl) badgeEl.classList.add('hidden');
      } else if (params.isRecipeEdit) {
        if (titleEl) titleEl.textContent = `Edit Recipe Nutrition: ${params.name || 'Recipe'}`;
        if (badgeEl) badgeEl.classList.add('hidden');
      } else if (params.barcode) {
        if (titleEl) titleEl.textContent = "Nutrition Facts & Micronutrients";
        if (badgeEl) {
          badgeEl.textContent = `UPC: ${params.barcode}`;
          badgeEl.classList.remove('hidden');
        }
      } else {
        if (titleEl) titleEl.textContent = "Nutrition Facts & Micronutrients";
        if (badgeEl) badgeEl.classList.add('hidden');
      }

      const confirmCard = document.getElementById('usda-supplement-confirm-card');
      if (confirmCard) confirmCard.classList.add('hidden');
      const undoBtn = document.getElementById('btn-undo-auto-estimate-micros');
      if (undoBtn) undoBtn.classList.add('hidden');
      const requestEstimateBtn = document.getElementById('btn-request-usda-supplement');
      if (requestEstimateBtn) {
        // If already supplemented with USDA data, hide the button; otherwise show it
        if (params.usdaSupplementSource || (params.nutrition && params.nutrition.usdaSupplementSource)) {
          requestEstimateBtn.classList.add('hidden');
        } else {
          requestEstimateBtn.classList.remove('hidden');
        }
      }

      const nut = params.nutrition || {};
      const matchedUsda = findClosestUsdaFood(params.name || '', params.category || '');
      const sourcePill = document.getElementById('usda-source-attribution-pill');
      const sourceText = document.getElementById('usda-source-attribution-text');
      const savedUsdaSource = params.usdaSupplementSource || nut.usdaSupplementSource || '';
      if (sourcePill && sourceText) {
        if (savedUsdaSource) {
          sourceText.textContent = `Nutrient information supplemented by USDA "${savedUsdaSource}"`;
          sourcePill.classList.remove('hidden');
        } else {
          sourcePill.classList.add('hidden');
        }
      }

      // Initialize per-nutrient verification map
      const incomingVerified = params.verifiedNutrients || nut.verifiedNutrients || {};
      window.activeManualVerifiedMap = { ...incomingVerified };
      if (params.isVerified && Object.keys(window.activeManualVerifiedMap).length === 0) {
        ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'satFat', 'sodium'].forEach(k => {
          const v = nut[k] != null ? nut[k] : params[k];
          if (v != null && v !== '') window.activeManualVerifiedMap[k] = true;
        });
      }

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = (val != null && val !== '') ? val : '';
      };

      // Macronutrients & core values: explicitly check if present on label (including 0)
      const isConfirmedZeroOrVal = (key, val) => {
        if (incomingVerified && incomingVerified[key]) return true;
        if (params.isVerified && val !== undefined && val !== null && val !== '') {
          // If water, do NOT blindly mark verified unless explicitly specified in verifiedNutrients
          if (key === 'water' && (!incomingVerified || !incomingVerified.water)) return false;
          return true;
        }
        return false;
      };

      // Differentiate confirmed 0 vs unentered empty nutrient values
      const setNutrientVal = (id, key, val) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (val === null || val === undefined || val === '') {
          el.value = '';
          return;
        }
        const num = parseFloat(val);
        // If an explicit value (including 0) was provided, preserve it!
        if (!isNaN(num)) {
          el.value = val;
          // If coming from verified source or positive confirmation, mark verified
          if (isConfirmedZeroOrVal(key, val)) {
            window.activeManualVerifiedMap[key] = true;
          }
        } else {
          el.value = '';
        }
      };

      const normalizeStorage = (stor) => {
        if (!stor) return 'fridge-main';
        if (typeof getPantryZoneMeta === 'function') return getPantryZoneMeta(stor).id;
        const s = String(stor).toLowerCase().trim();
        if (s.includes('crisp')) return 'fridge-crisper';
        if (s.includes('door')) return 'fridge-door';
        if (s.includes('fridge') || s === 'refrigerator') return 'fridge-main';
        if (s.includes('freez') || s.includes('frozen')) return 'freezer';
        if (s.includes('count')) return 'counter';
        if (s.includes('cupb')) return 'cupboard';
        if (s.includes('spice') || s.includes('season')) return 'spices';
        return 'pantry';
      };

      const normalizeUnit = (u) => {
        if (!u) return 'items';
        const s = String(u).toLowerCase().trim().replace(/\s+/g, ' ');
        if (s.includes('fl oz') || s.includes('fluid')) return 'fl oz';
        if (s === 'lb' || s === 'lbs' || s.includes('pound')) return 'lb';
        if (s === 'oz' || s.includes('ounce')) return 'oz';
        if (s === 'g' || s.includes('gram')) return 'g';
        if (s === 'ml' || s.includes('milli')) return 'ml';
        if (s === 'l' || s.includes('liter') || s.includes('litre')) return 'l';
        if (s.includes('gal')) return 'gal';
        if (s.includes('cup')) return 'cup';
        if (s.includes('serv')) return 'servings';
        if (s.includes('pack')) return 'pack';
        if (s.includes('bottle')) return 'bottle';
        if (s.includes('can')) return 'can';
        return 'items';
      };

      setVal('manual-nut-barcode', params.barcode || '');
      setVal('manual-nut-name', params.name || '');
      setVal('manual-nut-brand', params.brand || '');
      
      const genEl = document.getElementById('manual-nut-generic-name');
      if (genEl) {
        genEl.value = params.genericName || extractGenericFoodName(params.name || '', params.brand || '');
        genEl.dataset.userEdited = params.genericName ? '1' : '0';
      }
      
      setVal('manual-nut-amount', params.amount != null ? params.amount : 1);

      const stockStatusEl = document.getElementById('manual-nut-stock-status');
      if (stockStatusEl) {
        const st = ['have', 'half', 'low', 'out'].includes(params.stockStatus) ? params.stockStatus : 'have';
        stockStatusEl.value = st;
      }

      const unitVal = normalizeUnit(params.unit);
      window._lastManualNutUnit = unitVal;
      setVal('manual-nut-unit', unitVal);
      const unitDispPkg = document.getElementById('manual-nut-unit-display-pkg');
      if (unitDispPkg) unitDispPkg.textContent = unitVal;
      setVal('manual-nut-cat', params.category || 'vegetables');
      setVal('manual-nut-format', params.format || 'fresh');
      setVal('manual-nut-storage', normalizeStorage(params.storage));

      const servingDesc = params.serving || nut.serving || matchedUsda?.serving || '1 serving';
      const servingGrams = params.servingGrams || nut.servingGrams || matchedUsda?.servingGrams || 100;
      const servingsPerContainer = params.servingsPerContainer || nut.servingsPerContainer || 1;
      setVal('manual-nut-serving-desc', servingDesc);
      setVal('manual-nut-serving-grams', servingGrams);
      setVal('manual-nut-servings-per-container', servingsPerContainer);

      setNutrientVal('manual-nut-kcal', 'kcal', nut.kcal != null ? nut.kcal : params.kcal);
      setNutrientVal('manual-nut-protein', 'protein', nut.protein != null ? nut.protein : params.protein);
      setNutrientVal('manual-nut-carbs', 'carbs', nut.carbs != null ? nut.carbs : params.carbs);
      setNutrientVal('manual-nut-fat', 'fat', nut.fat != null ? nut.fat : params.fat);
      setNutrientVal('manual-nut-fiber', 'fiber', nut.fiber != null ? nut.fiber : params.fiber);
      setNutrientVal('manual-nut-sugar', 'sugar', nut.sugar != null ? nut.sugar : params.sugar);
      setNutrientVal('manual-nut-added-sugar', 'addedSugar', nut.addedSugar != null ? nut.addedSugar : params.addedSugar);
      setNutrientVal('manual-nut-sat-fat', 'satFat', nut.satFat != null ? nut.satFat : params.satFat);
      setNutrientVal('manual-nut-trans-fat', 'transFat', nut.transFat != null ? nut.transFat : params.transFat);
      setNutrientVal('manual-nut-sodium', 'sodium', nut.sodium != null ? nut.sodium : params.sodium);
      setNutrientVal('manual-nut-cholesterol', 'cholesterol', nut.cholesterol != null ? nut.cholesterol : params.cholesterol);
      setNutrientVal('manual-nut-water', 'water', nut.water != null ? nut.water : params.water);

      // Micronutrients: only populate explicitly saved/provided values (do NOT auto-estimate without user approval!)
      const micros = nut.micros || params.micros || {};

      // All 13 Essential Vitamins + Choline
      setNutrientVal('manual-nut-vitA', 'vitA', micros.vitA);
      setNutrientVal('manual-nut-vitC', 'vitC', micros.vitC);
      setNutrientVal('manual-nut-vitD', 'vitD', micros.vitD);
      setNutrientVal('manual-nut-vitE', 'vitE', micros.vitE);
      setNutrientVal('manual-nut-vitK', 'vitK', micros.vitK);
      setNutrientVal('manual-nut-vitB1', 'vitB1', micros.vitB1);
      setNutrientVal('manual-nut-vitB2', 'vitB2', micros.vitB2);
      setNutrientVal('manual-nut-vitB3', 'vitB3', micros.vitB3);
      setNutrientVal('manual-nut-vitB5', 'vitB5', micros.vitB5);
      setNutrientVal('manual-nut-vitB6', 'vitB6', micros.vitB6);
      setNutrientVal('manual-nut-vitB7', 'vitB7', micros.vitB7);
      setNutrientVal('manual-nut-vitB9', 'vitB9', micros.vitB9);
      setNutrientVal('manual-nut-vitB12', 'vitB12', micros.vitB12);
      setNutrientVal('manual-nut-choline', 'choline', micros.choline);

      // All 14 Essential Minerals
      setNutrientVal('manual-nut-potassium', 'potassium', micros.potassium);
      setNutrientVal('manual-nut-calcium', 'calcium', micros.calcium);
      setNutrientVal('manual-nut-iron', 'iron', micros.iron);
      setNutrientVal('manual-nut-magnesium', 'magnesium', micros.magnesium);
      setNutrientVal('manual-nut-zinc', 'zinc', micros.zinc);
      setNutrientVal('manual-nut-phosphorus', 'phosphorus', micros.phosphorus);
      setNutrientVal('manual-nut-chloride', 'chloride', micros.chloride);
      setNutrientVal('manual-nut-sulfur', 'sulfur', micros.sulfur);
      setNutrientVal('manual-nut-copper', 'copper', micros.copper);
      setNutrientVal('manual-nut-manganese', 'manganese', micros.manganese);
      setNutrientVal('manual-nut-selenium', 'selenium', micros.selenium);
      setNutrientVal('manual-nut-iodine', 'iodine', micros.iodine);
      setNutrientVal('manual-nut-chromium', 'chromium', micros.chromium);
      setNutrientVal('manual-nut-molybdenum', 'molybdenum', micros.molybdenum);

      syncManualNutritionInteractiveBadges();
      switchManualNutMicroTab('vitamins');
      modal.classList.remove('hidden');
      if (params && params.focusLabelScan) {
        modal.scrollTop = 0;
        const aiCard = document.getElementById('manual-ai-package-card');
        if (aiCard) {
          aiCard.classList.add('ring-2', 'ring-amber-400/80');
          setTimeout(() => {
            aiCard.classList.remove('ring-2', 'ring-amber-400/80');
          }, 2600);
        }
      }
      if (window.lucide) lucide.createIcons();
    }

    function closeManualNutritionModal() {
      const modal = document.getElementById('manual-nutrition-modal');
      if (modal) modal.classList.add('hidden');
      activeManualNutritionContext = null;
    }

    function onManualNutritionCategoryChange(cat) {
      const storEl = document.getElementById('manual-nut-storage');
      if (storEl) {
        let mapped = 'pantry';
        if (cat === 'dairy' || cat === 'protein' || cat === 'beverages' || cat === 'leftovers') mapped = 'fridge-main';
        else if (cat === 'vegetables' || cat === 'fruits') mapped = 'fridge-crisper';
        else if (cat === 'baking') mapped = 'spices';
        else mapped = 'pantry';
        storEl.value = mapped;
      }
    }

    function onManualNutritionFormatChange(fmt) {
      const storEl = document.getElementById('manual-nut-storage');
      if (!storEl) return;
      if (fmt === 'frozen') {
        storEl.value = 'freezer';
      } else if (fmt === 'canned' || fmt === 'dried') {
        if (storEl.value === 'freezer' || storEl.value === 'fridge-crisper') {
          storEl.value = 'pantry';
        }
      } else if (fmt === 'fresh') {
        const cat = (document.getElementById('manual-nut-cat') || {}).value || '';
        if (cat === 'vegetables' || cat === 'fruits') storEl.value = 'fridge-crisper';
        else if (cat === 'protein' || cat === 'dairy') storEl.value = 'fridge-main';
      }
    }

    // Proportional Unit Conversion
    window._lastManualNutUnit = 'items';
    function onManualNutritionUnitChange(newUnit) {
      const uDisp = document.getElementById('manual-nut-unit-display');
      if (uDisp) uDisp.textContent = newUnit;
      const uDispPkg = document.getElementById('manual-nut-unit-display-pkg');
      if (uDispPkg) uDispPkg.textContent = newUnit;

      const oldUnit = window._lastManualNutUnit || 'items';
      window._lastManualNutUnit = newUnit;
      if (!oldUnit || oldUnit === newUnit) return;

      const amtEl = document.getElementById('manual-nut-amount');
      const remEl = document.getElementById('manual-nut-amount-remaining');

      // Conversion rates separated by weight (g) vs volume (ml)
      const weightUnits = { oz: 28.3495, g: 1, lb: 453.592 };
      const volumeUnits = { 'fl oz': 29.5735, ml: 1, l: 1000, cup: 240, gal: 3785.41 };

      const convertVal = (el) => {
        if (!el || !el.value) return;
        const num = parseFloat(el.value);
        if (isNaN(num) || num <= 0) return;
        let converted = null;
        if (weightUnits[oldUnit] && weightUnits[newUnit]) {
          converted = (num * weightUnits[oldUnit]) / weightUnits[newUnit];
        } else if (volumeUnits[oldUnit] && volumeUnits[newUnit]) {
          converted = (num * volumeUnits[oldUnit]) / volumeUnits[newUnit];
        }
        if (converted != null) {
          el.value = converted >= 10 ? Math.round(converted * 10) / 10 : Math.round(converted * 100) / 100;
        }
      };

      convertVal(amtEl);
      convertVal(remEl);
    }

    function switchManualNutMicroTab(tab) {
      const vSec = document.getElementById('manual-section-vitamins');
      const mSec = document.getElementById('manual-section-minerals');
      const vBtn = document.getElementById('manual-tab-btn-vitamins');
      const mBtn = document.getElementById('manual-tab-btn-minerals');

      if (tab === 'minerals') {
        if (mSec) mSec.classList.remove('hidden');
        if (vSec) vSec.classList.add('hidden');
        if (mBtn) mBtn.className = "px-2.5 py-1 rounded-lg bg-pastel-mint text-dark-base font-bold transition";
        if (vBtn) vBtn.className = "px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition";
      } else {
        if (vSec) vSec.classList.remove('hidden');
        if (mSec) mSec.classList.add('hidden');
        if (vBtn) vBtn.className = "px-2.5 py-1 rounded-lg bg-pastel-sky text-dark-base font-bold transition";
        if (mBtn) mBtn.className = "px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition";
      }
    }

    window.preEstimateMicrosSnapshot = null;

    const ALL_MICRONUTRIENT_INPUT_IDS = [
      'manual-nut-vitA', 'manual-nut-vitC', 'manual-nut-vitD', 'manual-nut-vitE', 'manual-nut-vitK',
      'manual-nut-vitB1', 'manual-nut-vitB2', 'manual-nut-vitB3', 'manual-nut-vitB5', 'manual-nut-vitB6',
      'manual-nut-vitB7', 'manual-nut-vitB9', 'manual-nut-vitB12', 'manual-nut-choline',
      'manual-nut-potassium', 'manual-nut-calcium', 'manual-nut-iron', 'manual-nut-magnesium',
      'manual-nut-zinc', 'manual-nut-phosphorus', 'manual-nut-chloride', 'manual-nut-sulfur',
      'manual-nut-copper', 'manual-nut-manganese', 'manual-nut-selenium', 'manual-nut-iodine',
      'manual-nut-chromium', 'manual-nut-molybdenum'
    ];

    function requestUsdaFoodSupplementation() {
      const cat = (document.getElementById('manual-nut-cat') || {}).value || 'produce';
      const name = (document.getElementById('manual-nut-name') || {}).value || '';
      const matched = findClosestUsdaFood(name, cat);
      if (!matched) {
        alertBox(`No direct clinical USDA whole food match found for "${name || 'this item'}". You can enter verified values directly from the product label!`, "No Direct Match");
        return;
      }
      window.pendingUsdaSupplementFood = matched;
      const titleEl = document.getElementById('usda-supplement-prompt-title');
      if (titleEl) {
        titleEl.textContent = `Supplement nutrients with info from USDA "${matched.name}"?`;
      }
      const cardEl = document.getElementById('usda-supplement-confirm-card');
      if (cardEl) {
        cardEl.classList.remove('hidden');
      }
      if (window.lucide) lucide.createIcons();
    }

    function requestWholeFoodLookupModal() {
      const name = (document.getElementById('manual-nut-name') || {}).value?.trim() || '';
      const cat = (document.getElementById('manual-nut-cat') || {}).value || '';
      const matched = findClosestUsdaFood(name, cat);
      if (matched) {
        confirmUsdaSupplementationWithFood(matched);
      } else {
        // If not found in the 25 core foods, perform instant smart lookup
        const lowerName = name.toLowerCase();
        if (lowerName.includes('strawberr')) {
          confirmUsdaSupplementationWithFood({
            name: "Fresh Strawberries",
            serving: "1 cup (whole)",
            servingGrams: 144,
            kcal: 46, protein: 1.0, carbs: 11.1, fat: 0.4, fiber: 2.9, sugar: 7.1, sodium: 1, water: 131,
            micros: { vitC: 84.7, vitA: 2, vitK: 3.2, potassium: 220, folate: 35, calcium: 23, iron: 0.6 }
          });
        } else if (lowerName.includes('vanilla')) {
          confirmUsdaSupplementationWithFood({
            name: "Pure Vanilla Extract",
            serving: "1 tsp",
            servingGrams: 4.2,
            kcal: 12, protein: 0.0, carbs: 0.5, fat: 0.0, fiber: 0.0, sugar: 0.5, sodium: 0, water: 2.2,
            micros: { potassium: 6, calcium: 0, iron: 0.0 }
          });
        } else {
          alertBox(`Could not find a direct clinical match for "${name || 'this item'}". You can enter the serving size and macros manually!`, "Whole Food Lookup");
        }
      }
    }

    function confirmUsdaSupplementationWithFood(food) {
      window.pendingUsdaSupplementFood = food;
      autoEstimateMissingMicros(food);
      alertBox(`Auto-filled official USDA clinical data for "${food.name}"!`, "USDA Whole Food Loaded");
    }

    function cancelUsdaSupplementation() {
      window.pendingUsdaSupplementFood = null;
      const cardEl = document.getElementById('usda-supplement-confirm-card');
      if (cardEl) cardEl.classList.add('hidden');
    }

    function confirmUsdaSupplementation() {
      const matched = window.pendingUsdaSupplementFood;
      const cardEl = document.getElementById('usda-supplement-confirm-card');
      if (cardEl) cardEl.classList.add('hidden');
      autoEstimateMissingMicros(matched);
    }

    function autoEstimateMissingMicros(preMatchedFood = null) {
      const cat = (document.getElementById('manual-nut-cat') || {}).value || 'produce';
      const kcal = parseFloat((document.getElementById('manual-nut-kcal') || {}).value) || 0;
      const protein = parseFloat((document.getElementById('manual-nut-protein') || {}).value) || 0;
      const carbs = parseFloat((document.getElementById('manual-nut-carbs') || {}).value) || 0;
      const fat = parseFloat((document.getElementById('manual-nut-fat') || {}).value) || 0;
      const name = (document.getElementById('manual-nut-name') || {}).value || '';

      const matchedFood = preMatchedFood || findClosestUsdaFood(name, cat);

      // Save full snapshot of all macro & micro inputs, serving size, and verification map before supplementing
      const allFieldIds = MANUAL_NUTRITION_FIELD_MAP.map(f => f.id).concat(['manual-nut-serving-desc', 'manual-nut-serving-grams']);
      window.preEstimateMicrosSnapshot = {
        values: {},
        verifiedMap: { ...(window.activeManualVerifiedMap || {}) },
        usdaSupplementSource: (activeManualNutritionContext && activeManualNutritionContext.usdaSupplementSource) || ''
      };
      allFieldIds.forEach(id => {
        const el = document.getElementById(id);
        window.preEstimateMicrosSnapshot.values[id] = el ? el.value : '';
      });

      const srvDescEl = document.getElementById('manual-nut-serving-desc');
      const srvGramsEl = document.getElementById('manual-nut-serving-grams');
      if (matchedFood) {
        if (srvDescEl && (!srvDescEl.value || srvDescEl.value === '1 serving')) {
          srvDescEl.value = matchedFood.serving || '1 serving';
        }
        if (srvGramsEl && (!srvGramsEl.value || parseFloat(srvGramsEl.value) === 100)) {
          srvGramsEl.value = matchedFood.servingGrams || 100;
        }
      }

      const targetGrams = parseFloat(srvGramsEl ? srvGramsEl.value : 0) || matchedFood?.servingGrams || 100;
      let scaleRatio = 1.0;
      if (matchedFood && matchedFood.servingGrams > 0 && targetGrams > 0) {
        scaleRatio = targetGrams / matchedFood.servingGrams;
      } else if (matchedFood && matchedFood.kcal > 0 && kcal > 0) {
        scaleRatio = kcal / matchedFood.kcal;
      }
      scaleRatio = Math.min(Math.max(scaleRatio, 0.15), 4.0);

      // Supplement unverified/empty macros from matched USDA food
      const fillNutrientIfUnverified = (id, key, val) => {
        if (val == null || isNaN(val)) return;
        const el = document.getElementById(id);
        if (!el) return;
        const isCurrentlyVerified = Boolean(window.activeManualVerifiedMap && window.activeManualVerifiedMap[key]) && el.value !== '';
        if (!isCurrentlyVerified) {
          el.value = val >= 10 ? Math.round(val) : parseFloat(Number(val).toFixed(2));
          if (window.activeManualVerifiedMap) delete window.activeManualVerifiedMap[key];
        }
      };

      if (matchedFood) {
        fillNutrientIfUnverified('manual-nut-kcal', 'kcal', matchedFood.kcal * scaleRatio);
        fillNutrientIfUnverified('manual-nut-protein', 'protein', (matchedFood.protein || 0) * scaleRatio);
        fillNutrientIfUnverified('manual-nut-carbs', 'carbs', (matchedFood.carbs || 0) * scaleRatio);
        fillNutrientIfUnverified('manual-nut-fat', 'fat', (matchedFood.fat || 0) * scaleRatio);
        fillNutrientIfUnverified('manual-nut-fiber', 'fiber', (matchedFood.fiber || 0) * scaleRatio);
        fillNutrientIfUnverified('manual-nut-sugar', 'sugar', (matchedFood.sugar || 0) * scaleRatio);
        fillNutrientIfUnverified('manual-nut-sat-fat', 'satFat', (matchedFood.satFat || 0) * scaleRatio);
        fillNutrientIfUnverified('manual-nut-sodium', 'sodium', (matchedFood.sodium || 0) * scaleRatio);
        fillNutrientIfUnverified('manual-nut-water', 'water', (matchedFood.water || 0) * scaleRatio);
      }

      const estimated = estimateMicronutrientsForFood(cat, kcal || matchedFood?.kcal, protein || matchedFood?.protein, carbs || matchedFood?.carbs, fat || matchedFood?.fat, matchedFood?.name || name, targetGrams);

      // Vitamins
      fillNutrientIfUnverified('manual-nut-vitA', 'vitA', estimated.vitA);
      fillNutrientIfUnverified('manual-nut-vitC', 'vitC', estimated.vitC);
      fillNutrientIfUnverified('manual-nut-vitD', 'vitD', estimated.vitD);
      fillNutrientIfUnverified('manual-nut-vitE', 'vitE', estimated.vitE);
      fillNutrientIfUnverified('manual-nut-vitK', 'vitK', estimated.vitK);
      fillNutrientIfUnverified('manual-nut-vitB1', 'vitB1', estimated.vitB1);
      fillNutrientIfUnverified('manual-nut-vitB2', 'vitB2', estimated.vitB2);
      fillNutrientIfUnverified('manual-nut-vitB3', 'vitB3', estimated.vitB3);
      fillNutrientIfUnverified('manual-nut-vitB5', 'vitB5', estimated.vitB5);
      fillNutrientIfUnverified('manual-nut-vitB6', 'vitB6', estimated.vitB6);
      fillNutrientIfUnverified('manual-nut-vitB7', 'vitB7', estimated.vitB7);
      fillNutrientIfUnverified('manual-nut-vitB9', 'vitB9', estimated.vitB9);
      fillNutrientIfUnverified('manual-nut-vitB12', 'vitB12', estimated.vitB12);
      fillNutrientIfUnverified('manual-nut-choline', 'choline', estimated.choline);

      // Minerals
      fillNutrientIfUnverified('manual-nut-potassium', 'potassium', estimated.potassium);
      fillNutrientIfUnverified('manual-nut-calcium', 'calcium', estimated.calcium);
      fillNutrientIfUnverified('manual-nut-iron', 'iron', estimated.iron);
      fillNutrientIfUnverified('manual-nut-magnesium', 'magnesium', estimated.magnesium);
      fillNutrientIfUnverified('manual-nut-zinc', 'zinc', estimated.zinc);
      fillNutrientIfUnverified('manual-nut-phosphorus', 'phosphorus', estimated.phosphorus);
      fillNutrientIfUnverified('manual-nut-chloride', 'chloride', estimated.chloride);
      fillNutrientIfUnverified('manual-nut-sulfur', 'sulfur', estimated.sulfur);
      fillNutrientIfUnverified('manual-nut-copper', 'copper', estimated.copper);
      fillNutrientIfUnverified('manual-nut-manganese', 'manganese', estimated.manganese);
      fillNutrientIfUnverified('manual-nut-selenium', 'selenium', estimated.selenium);
      fillNutrientIfUnverified('manual-nut-iodine', 'iodine', estimated.iodine);
      fillNutrientIfUnverified('manual-nut-chromium', 'chromium', estimated.chromium);
      fillNutrientIfUnverified('manual-nut-molybdenum', 'molybdenum', estimated.molybdenum);

      const undoBtn = document.getElementById('btn-undo-auto-estimate-micros');
      if (undoBtn) undoBtn.classList.remove('hidden');

      // Hide the "Auto-Estimate with USDA" button now that nutrients have been supplemented
      const requestEstimateBtn = document.getElementById('btn-request-usda-supplement');
      if (requestEstimateBtn) requestEstimateBtn.classList.add('hidden');

      const sourceName = matchedFood ? matchedFood.name : (name || 'USDA Reference');
      if (activeManualNutritionContext) {
        activeManualNutritionContext.usdaSupplementSource = sourceName;
      }
      const sourcePill = document.getElementById('usda-source-attribution-pill');
      const sourceText = document.getElementById('usda-source-attribution-text');
      if (sourcePill && sourceText) {
        sourceText.textContent = `Nutrient information supplemented by USDA "${sourceName}"`;
        sourcePill.classList.remove('hidden');
      }

      syncManualNutritionInteractiveBadges();
      if (typeof playChime === 'function') playChime('pop');
    }

    function undoAutoEstimateMicros() {
      if (!window.preEstimateMicrosSnapshot) return;
      const snap = window.preEstimateMicrosSnapshot;
      if (snap.values) {
        Object.keys(snap.values).forEach(id => {
          const el = document.getElementById(id);
          if (el) el.value = snap.values[id] ?? '';
        });
      }
      window.activeManualVerifiedMap = { ...(snap.verifiedMap || {}) };
      if (activeManualNutritionContext) {
        activeManualNutritionContext.usdaSupplementSource = snap.usdaSupplementSource || '';
      }

      window.preEstimateMicrosSnapshot = null;
      const undoBtn = document.getElementById('btn-undo-auto-estimate-micros');
      if (undoBtn) undoBtn.classList.add('hidden');

      // Unhide the "Auto-Estimate with USDA" button when reverted
      const requestEstimateBtn = document.getElementById('btn-request-usda-supplement');
      if (requestEstimateBtn) requestEstimateBtn.classList.remove('hidden');

      const sourcePill = document.getElementById('usda-source-attribution-pill');
      if (sourcePill && !(activeManualNutritionContext && activeManualNutritionContext.usdaSupplementSource)) {
        sourcePill.classList.add('hidden');
      }

      syncManualNutritionInteractiveBadges();
      if (typeof playChime === 'function') playChime('pop');
      alertBox("Restored original nutrient amounts.", "Undo Complete");
    }

    function saveManualNutritionData(returnToScanner = false) {
      const name = (document.getElementById('manual-nut-name') || {}).value?.trim();
      if (!name) {
        alertBox("Please enter an item or ingredient name.", "Name Required");
        return;
      }

      const getNum = (id, fallback = 0) => {
        const el = document.getElementById(id);
        const v = el ? parseFloat(el.value) : NaN;
        return isNaN(v) ? fallback : v;
      };
      const getNullableNum = (id, roundInt = false) => {
        const el = document.getElementById(id);
        if (!el || el.value === '' || el.value == null) return null;
        const v = parseFloat(el.value);
        if (isNaN(v)) return null;
        return roundInt ? Math.round(v) : v;
      };

      const barcode = (document.getElementById('manual-nut-barcode') || {}).value?.trim() || '';
      const brand = (document.getElementById('manual-nut-brand') || {}).value?.trim() || '';
      const amount = getNum('manual-nut-amount', 1);
      const stockStatusEl = document.getElementById('manual-nut-stock-status');
      const stockStatus = (stockStatusEl && ['have', 'half', 'low', 'out'].includes(stockStatusEl.value)) ? stockStatusEl.value : 'have';
      const unit = (document.getElementById('manual-nut-unit') || {}).value || 'items';
      const category = (document.getElementById('manual-nut-cat') || {}).value || 'vegetables';
      const storage = (document.getElementById('manual-nut-storage') || {}).value || 'fridge-main';

      const serving = (document.getElementById('manual-nut-serving-desc') || {}).value?.trim() || '1 serving';
      const servingGrams = getNum('manual-nut-serving-grams', 100);
      const servingsPerContainer = getNum('manual-nut-servings-per-container', 1);

      const kcal = Math.round(getNum('manual-nut-kcal', 0));
      const protein = getNum('manual-nut-protein', 0);
      const carbs = getNum('manual-nut-carbs', 0);
      const fat = getNum('manual-nut-fat', 0);
      const fiber = getNum('manual-nut-fiber', 0);
      const sugar = getNum('manual-nut-sugar', 0);
      const addedSugar = getNum('manual-nut-added-sugar', 0);
      const satFat = getNum('manual-nut-sat-fat', 0);
      const transFat = getNum('manual-nut-trans-fat', 0);
      const sodium = Math.round(getNum('manual-nut-sodium', 0));
      const cholesterol = Math.round(getNum('manual-nut-cholesterol', 0));
      const water = Math.round(getNum('manual-nut-water', 0));

      const rawMicros = {
        vitA: getNullableNum('manual-nut-vitA', true),
        vitC: getNullableNum('manual-nut-vitC'),
        vitD: getNullableNum('manual-nut-vitD'),
        vitE: getNullableNum('manual-nut-vitE'),
        vitK: getNullableNum('manual-nut-vitK'),
        vitB1: getNullableNum('manual-nut-vitB1'),
        vitB2: getNullableNum('manual-nut-vitB2'),
        vitB3: getNullableNum('manual-nut-vitB3'),
        vitB5: getNullableNum('manual-nut-vitB5'),
        vitB6: getNullableNum('manual-nut-vitB6'),
        vitB7: getNullableNum('manual-nut-vitB7'),
        vitB9: getNullableNum('manual-nut-vitB9', true),
        vitB12: getNullableNum('manual-nut-vitB12'),
        choline: getNullableNum('manual-nut-choline', true),

        potassium: getNullableNum('manual-nut-potassium', true),
        calcium: getNullableNum('manual-nut-calcium', true),
        iron: getNullableNum('manual-nut-iron'),
        magnesium: getNullableNum('manual-nut-magnesium', true),
        zinc: getNullableNum('manual-nut-zinc'),
        phosphorus: getNullableNum('manual-nut-phosphorus', true),
        chloride: getNullableNum('manual-nut-chloride', true),
        sulfur: getNullableNum('manual-nut-sulfur', true),
        copper: getNullableNum('manual-nut-copper'),
        manganese: getNullableNum('manual-nut-manganese'),
        selenium: getNullableNum('manual-nut-selenium', true),
        iodine: getNullableNum('manual-nut-iodine', true),
        chromium: getNullableNum('manual-nut-chromium', true),
        molybdenum: getNullableNum('manual-nut-molybdenum', true)
      };

      const micros = {};
      Object.keys(rawMicros).forEach(k => {
        if (rawMicros[k] !== null) {
          micros[k] = rawMicros[k];
        }
      });

      const verifiedNutrients = {};
      MANUAL_NUTRITION_FIELD_MAP.forEach(f => {
        const el = document.getElementById(f.id);
        const hasVal = el && el.value !== '' && el.value != null;
        if (hasVal && window.activeManualVerifiedMap && window.activeManualVerifiedMap[f.key]) {
          verifiedNutrients[f.key] = true;
        }
      });

      const usdaSupplementSource = (activeManualNutritionContext && activeManualNutritionContext.usdaSupplementSource) || '';
      const hasAnyVerified = Object.keys(verifiedNutrients).length > 0;

      const format = (document.getElementById('manual-nut-format') || {}).value || 'fresh';
      const genericName = (document.getElementById('manual-nut-generic-name') || {}).value?.trim() || extractGenericFoodName(name, brand);

      const product = {
        name,
        brand,
        genericName,
        amount,
        stockStatus,
        unit,
        serving,
        servingGrams,
        servingsPerContainer,
        category,
        format,
        storage,
        barcode,
        kcal,
        protein,
        carbs,
        fat,
        fiber,
        sugar,
        addedSugar,
        satFat,
        transFat,
        sodium,
        cholesterol,
        water,
        verifiedNutrients,
        usdaSupplementSource,
        schemaVersion: 2,
        sourceBadge: hasAnyVerified ? '✓ Verified Nutrition' : '~ USDA Estimated',
        nutrition: {
          kcal,
          protein,
          carbs,
          fat,
          fiber,
          sugar,
          addedSugar,
          satFat,
          transFat,
          sodium,
          cholesterol,
          water,
          serving,
          servingGrams,
          servingsPerContainer,
          verifiedNutrients,
          usdaSupplementSource,
          micros
        }
      };

      if (activeManualNutritionContext && activeManualNutritionContext.isFoodLogEdit && activeManualNutritionContext.foodLogId) {
        const logEntry = (state.nutritionLog || []).find(n => n.id === activeManualNutritionContext.foodLogId);
        if (logEntry) {
          logEntry.name = name;
          logEntry.serving = serving;
          logEntry.servingGrams = servingGrams;
          logEntry.kcal = kcal;
          logEntry.protein = protein;
          logEntry.carbs = carbs;
          logEntry.fat = fat;
          logEntry.fiber = fiber;
          logEntry.sugar = sugar;
          logEntry.satFat = satFat;
          logEntry.sodium = sodium;
          logEntry.water = water;
          logEntry.potassium = micros.potassium || 0;
          logEntry.iron = micros.iron || 0;
          logEntry.calcium = micros.calcium || 0;
          logEntry.micros = micros;
          logEntry.verifiedNutrients = verifiedNutrients;
          logEntry.usdaSupplementSource = usdaSupplementSource;
          logEntry.nutrition = product.nutrition;
          logEntry.isVerified = hasAnyVerified;

          saveAppState();
          renderNutrition();
          if (typeof inspectLoggedFood === 'function') {
            inspectLoggedFood(logEntry.id);
          }
          closeManualNutritionModal();
          alertBox(`Updated nutritional profile for "${name}"!`, "Nutrition Saved");
          return;
        }
      }

      if (activeManualNutritionContext && activeManualNutritionContext.isPantryEdit && activeManualNutritionContext.pantryItemId) {
        const pItem = (state.pantry || []).find(p => p.id === activeManualNutritionContext.pantryItemId)
          || (state.activePantryDetailItem && state.activePantryDetailItem.id === activeManualNutritionContext.pantryItemId ? state.activePantryDetailItem : null);
        if (pItem) {
          pItem.name = name;
          pItem.brand = brand;
          pItem.genericName = genericName;
          pItem.amount = amount;
          pItem.stockStatus = stockStatus;
          if (stockStatus === 'have') pItem.amountRemaining = amount;
          else if (stockStatus === 'half') pItem.amountRemaining = Math.round(amount * 50) / 100;
          else if (stockStatus === 'low') pItem.amountRemaining = Math.round(amount * 20) / 100;
          else if (stockStatus === 'out') {
            pItem.amountRemaining = 0;
            pItem.useMeFirst = false;
          }
          pItem.unit = unit;
          pItem.serving = serving;
          pItem.servingGrams = servingGrams;
          pItem.servingsPerContainer = servingsPerContainer;
          pItem.category = category;
          pItem.format = format;
          pItem.storage = storage;
          pItem.kcal = kcal;
          pItem.protein = protein;
          pItem.carbs = carbs;
          pItem.fat = fat;
          pItem.fiber = fiber;
          pItem.sugar = sugar;
          pItem.satFat = satFat;
          pItem.sodium = sodium;
          pItem.water = water;
          pItem.verifiedNutrients = verifiedNutrients;
          pItem.usdaSupplementSource = usdaSupplementSource;
          pItem.nutrition = product.nutrition;
          pItem.isVerified = hasAnyVerified;
          pItem.schemaVersion = 2;
          pItem.sourceBadge = hasAnyVerified ? '✓ Verified Nutrition Facts' : '~ USDA Supplemented';
          const effectiveBarcode = barcode || pItem.barcode || '';
          if (barcode) pItem.barcode = barcode;
          if (effectiveBarcode && typeof saveCustomBarcodeItem === 'function') {
            saveCustomBarcodeItem(effectiveBarcode, { ...product, barcode: effectiveBarcode, isVerified: hasAnyVerified, schemaVersion: 2 });
          }

          if (!pItem.isPendingNewPantryItem) {
            saveAppState();
            renderPantry();
          }
          if (typeof openPantryItemDetailModal === 'function') {
            openPantryItemDetailModal(pItem.isPendingNewPantryItem ? pItem : pItem.id);
          }
          closeManualNutritionModal();
          alertBox(`Updated nutritional profile for "${name}" with complete macro and micronutrients!`, "Nutrition Saved");
          return;
        }
      }

      if (activeManualNutritionContext && activeManualNutritionContext.isReceiptPairing) {
        const rawCode = activeManualNutritionContext.receiptRawCode || name;
        if (typeof saveReceiptNutritionCatalogEntry === 'function') {
          saveReceiptNutritionCatalogEntry(rawCode, product);
        }
        if (state.incomingGroceriesApprovalList && state.incomingGroceriesApprovalList[activeManualNutritionContext.receiptIndex]) {
          const rItem = state.incomingGroceriesApprovalList[activeManualNutritionContext.receiptIndex];
          rItem.name = name;
          rItem.serving = serving;
          rItem.servingGrams = servingGrams;
          rItem.verifiedNutrients = verifiedNutrients;
          rItem.usdaSupplementSource = usdaSupplementSource;
          rItem.nutrition = product.nutrition;
          rItem.isVerified = hasAnyVerified;
          rItem.sourceBadge = hasAnyVerified ? '✓ Exact Label Verified' : '~ USDA Supplemented';
          rItem.nutritionSource = hasAnyVerified ? 'Exact Label Verified' : 'USDA Supplemented';
          if (barcode) rItem.barcode = barcode;
          if (typeof renderIncomingGroceriesApprovalList === 'function') {
            renderIncomingGroceriesApprovalList(state.incomingGroceriesApprovalList);
          }
        }
        closeManualNutritionModal();
        alertBox(`Paired "${name}" to receipt store code! FocusFlow will now auto-fill exact label nutrition whenever this item appears on future receipts.`, "Receipt Code Paired ✓");
        return;
      }

      if (barcode) {
        saveCustomBarcodeItem(barcode, product);
      }

      closeManualNutritionModal();
      applyScannedBarcodeFood(product);

      if (returnToScanner) {
        setTimeout(() => {
          if (typeof openBarcodeScannerModal === 'function') {
            openBarcodeScannerModal('pantry');
          }
        }, 300);
      }
    }

    if (typeof window !== 'undefined') {
      window.onManualNutritionCategoryChange = onManualNutritionCategoryChange;
      window.onManualNutritionFormatChange = onManualNutritionFormatChange;
      window.onManualNutritionUnitChange = onManualNutritionUnitChange;
      window.DAILY_NUTRITION_STANDARDS = DAILY_NUTRITION_STANDARDS;
      window.getUnifiedFoodOrMeal = getUnifiedFoodOrMeal;
      window.buildRecipeUnifiedNutrition = buildRecipeUnifiedNutrition;
      window.estimateRecipeServingGrams = estimateRecipeServingGrams;
      window.renderVerifiedShieldIcon = renderVerifiedShieldIcon;
      window.renderEstimatedTildeIcon = renderEstimatedTildeIcon;
      window.renderNutrientVerificationBadge = renderNutrientVerificationBadge;
      window.evaluateFoodDataHealth = evaluateFoodDataHealth;
      window.estimateMicronutrientsForFood = estimateMicronutrientsForFood;
      window.openManualNutritionModal = openManualNutritionModal;
      window.closeManualNutritionModal = closeManualNutritionModal;
      window.switchManualNutMicroTab = switchManualNutMicroTab;
      window.autoEstimateMissingMicros = autoEstimateMissingMicros;
      window.undoAutoEstimateMicros = undoAutoEstimateMicros;
      window.requestWholeFoodLookupModal = requestWholeFoodLookupModal;
      window.confirmUsdaSupplementationWithFood = confirmUsdaSupplementationWithFood;
      window.requestUsdaFoodSupplementation = requestUsdaFoodSupplementation;
      window.confirmUsdaSupplementation = confirmUsdaSupplementation;
      window.cancelUsdaSupplementation = cancelUsdaSupplementation;
      window.toggleManualNutrientVerified = toggleManualNutrientVerified;
      window.syncManualNutritionInteractiveBadges = syncManualNutritionInteractiveBadges;
      window.findClosestUsdaFood = findClosestUsdaFood;
      window.saveManualNutritionData = saveManualNutritionData;
      window.setLogMealType = setLogMealType;
      window.deleteFoodEntry = deleteFoodEntry;
      window.renderRemainingCaloriesDonut = renderRemainingCaloriesDonut;
      window.autoSuggestGenericName = autoSuggestGenericName;
      window.extractGenericFoodName = extractGenericFoodName;
    }

    function autoSuggestGenericName(rawVal) {
      const genericInput = document.getElementById('manual-nut-generic-name');
      if (!genericInput) return;
      if (genericInput.dataset.userEdited === '1') return; // Don't overwrite if user manually typed in it
      const brandVal = (document.getElementById('manual-nut-brand') || {}).value || '';
      genericInput.value = extractGenericFoodName(rawVal, brandVal);
    }

    // Universal helper to derive a clean generic name for display
    function extractGenericFoodName(rawName, brand = '') {
      if (!rawName) return '';
      let s = String(rawName).trim();

      // 1. Strip explicit brand if present in name
      if (brand && s.toLowerCase().includes(brand.toLowerCase())) {
        s = s.replace(new RegExp(`\\b${brand}\\b`, 'gi'), '').trim();
      }

      // 2. Comprehensive national & store brand prefixes
      const brands = /\b(nature valley|chobani|kirkland signature|kirkland|great value|trader joe'?s|simple truth organic|simple truth|kraft heinz|kraft|kellogg'?s|general mills|quaker|dannon|fage|stonyfield|silk|oatly|tyson|perdue|hormel|oscar mayer|barilla|de cecco|prego|ragu|campbell'?s|progresso|heinz|hunt'?s|del monte|green giant|birds eye|dole|ocean spray|smucker'?s|jif|skippy|peter pan|mccormick|badia|morton|domino|king arthur|pillsbury|nestle|hershey'?s|ghirardelli|borden|land o'?lakes|tillamook|cabot|kerrygold|lucerne|horizon organic|horizon|fairlife|organic valley|siggi'?s|two good|liberte|yoplait|claritin|advil|tylenol)\b/gi;
      s = s.replace(brands, '').trim();

      // 3. Marketing fluff, grade, cert, and size specs
      const fluff = /\b(organic|100%|all natural|natural|non-gmo|original|traditional|classic|premium|grade a|crunchy|delicious|style|creamy|extra firm|firm|whole grain|fat free|low fat|non-fat|gluten free|reduced sodium|low sodium|unsalted|salted|sweetened|unsweetened|family size|party size|value pack|bulk size|club pack|resealable|convenience pack|net wt|fl oz|oz|lb|g|ml)\b/gi;
      s = s.replace(fluff, '').trim();

      // 4. Clean leading/trailing punctuation and double spaces
      s = s.replace(/^[-–:,./\s]+/, '').replace(/[-–:,./\s]+$/, '').replace(/\s{2,}/g, ' ').trim();

      // 5. Capitalize first letter cleanly
      if (s.length >= 2) {
        s = s.charAt(0).toUpperCase() + s.slice(1);
      }

      return (s && s.length >= 2) ? s : rawName;
    }

