(() => {
    'use strict';

    const YEARS_TO_PROJECT = 20;
    const MILESTONE_YEARS = new Set([1, 5, 10, 15, 20]);

    const defaultValues = {
        systemSize: 6.6,
        peakSunHours: 4.5,
        installedCost: 6500,
        efficiencyFactor: 0.80,
        dailyProduction: 0,
        dailyUsage: 18,
        importRate: 0.38,
        feedInTariff: 0.08,
        selfConsumption: 45,
        priceIncrease: 3,
        degradation: 0.5,
        batteryCost: 0,
        batterySavings: 0
    };

    const inputs = {
        systemSize: document.getElementById('systemSize'),
        peakSunHours: document.getElementById('peakSunHours'),
        installedCost: document.getElementById('installedCost'),
        efficiencyFactor: document.getElementById('efficiencyFactor'),
        dailyProduction: document.getElementById('dailyProduction'),
        dailyUsage: document.getElementById('dailyUsage'),
        importRate: document.getElementById('importRate'),
        feedInTariff: document.getElementById('feedInTariff'),
        selfConsumption: document.getElementById('selfConsumption'),
        priceIncrease: document.getElementById('priceIncrease'),
        degradation: document.getElementById('degradation'),
        batteryCost: document.getElementById('batteryCost'),
        batterySavings: document.getElementById('batterySavings')
    };

    const outputs = {
        annualBenefit: document.getElementById('annualBenefit'),
        paybackYears: document.getElementById('paybackYears'),
        netBenefit5: document.getElementById('netBenefit5'),
        netBenefit10: document.getElementById('netBenefit10'),
        effectiveDailyProduction: document.getElementById('effectiveDailyProduction'),
        yearlyGeneration: document.getElementById('yearlyGeneration'),
        selfUsedKwh: document.getElementById('selfUsedKwh'),
        exportedKwh: document.getElementById('exportedKwh'),
        gridOffsetValue: document.getElementById('gridOffsetValue'),
        exportIncome: document.getElementById('exportIncome'),
        totalInvestment: document.getElementById('totalInvestment'),
        roiTableBody: document.getElementById('roiTableBody')
    };

    const resetBtn = document.getElementById('resetBtn');

    const currencyFormatter = new Intl.NumberFormat('en-AU', {
        style: 'currency',
        currency: 'AUD',
        maximumFractionDigits: 0
    });

    const preciseCurrencyFormatter = new Intl.NumberFormat('en-AU', {
        style: 'currency',
        currency: 'AUD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    const kwhFormatter = new Intl.NumberFormat('en-AU', {
        maximumFractionDigits: 1
    });

    function formatCurrency(value) {
        return currencyFormatter.format(value);
    }

    function formatCurrencyPrecise(value) {
        return preciseCurrencyFormatter.format(value);
    }

    function formatKwh(value) {
        return `${kwhFormatter.format(value)} kWh`;
    }

    function getNumber(key) {
        const element = inputs[key];
        if (!element) return 0;

        const value = Number.parseFloat(element.value);
        return Number.isFinite(value) ? value : 0;
    }

    function setText(node, value) {
        if (node) {
            node.textContent = value;
        }
    }

    function resetDefaults() {
        for (const [key, value] of Object.entries(defaultValues)) {
            if (inputs[key]) {
                inputs[key].value = value;
            }
        }

        calculateSolarRoi();
    }

    function calculateSolarRoi() {
        const systemSize = getNumber('systemSize');
        const peakSunHours = getNumber('peakSunHours');
        const efficiencyFactor = getNumber('efficiencyFactor');
        const manualDailyProduction = getNumber('dailyProduction');
        const dailyUsage = getNumber('dailyUsage');
        const installedCost = getNumber('installedCost');
        const importRate = getNumber('importRate');
        const feedInTariff = getNumber('feedInTariff');
        const batteryCost = getNumber('batteryCost');
        const batterySavings = getNumber('batterySavings');

        const selfConsumptionRate = Math.min(
            Math.max(getNumber('selfConsumption') / 100, 0),
            1
        );

        const priceIncreaseRate = getNumber('priceIncrease') / 100;
        const degradationRate = getNumber('degradation') / 100;

        const estimatedDailyProduction =
            systemSize * peakSunHours * efficiencyFactor;

        const effectiveDailyProduction =
            manualDailyProduction > 0
                ? manualDailyProduction
                : estimatedDailyProduction;

        const yearlyGeneration = effectiveDailyProduction * 365;
        const yearlyUsage = dailyUsage * 365;
        const totalInvestment = installedCost + batteryCost;

        const selfUsedKwh = Math.min(
            yearlyGeneration * selfConsumptionRate,
            yearlyUsage
        );

        const exportedKwh = Math.max(yearlyGeneration - selfUsedKwh, 0);

        const yearOneOffsetValue = selfUsedKwh * importRate;
        const yearOneExportIncome = exportedKwh * feedInTariff;
        const yearOneBenefit =
            yearOneOffsetValue + yearOneExportIncome + batterySavings;

        const paybackYears =
            yearOneBenefit > 0 ? totalInvestment / yearOneBenefit : null;

        setText(outputs.annualBenefit, formatCurrency(yearOneBenefit));
        setText(
            outputs.paybackYears,
            paybackYears !== null ? `${paybackYears.toFixed(1)} years` : 'N/A'
        );
        setText(
            outputs.effectiveDailyProduction,
            formatKwh(effectiveDailyProduction)
        );
        setText(outputs.yearlyGeneration, formatKwh(yearlyGeneration));
        setText(outputs.selfUsedKwh, formatKwh(selfUsedKwh));
        setText(outputs.exportedKwh, formatKwh(exportedKwh));
        setText(outputs.gridOffsetValue, formatCurrency(yearOneOffsetValue));
        setText(outputs.exportIncome, formatCurrency(yearOneExportIncome));
        setText(outputs.totalInvestment, formatCurrency(totalInvestment));

        let cumulativeBenefit = 0;
        let net5 = 0;
        let net10 = 0;

        let generationFactor = 1;
        let tariffFactor = 1;

        const generationDecayMultiplier = 1 - degradationRate;
        const tariffGrowthMultiplier = 1 + priceIncreaseRate;

        const rows = [];

        for (let year = 1; year <= YEARS_TO_PROJECT; year++) {
            if (year > 1) {
                generationFactor *= generationDecayMultiplier;
                tariffFactor *= tariffGrowthMultiplier;
            }

            const projectedSelfUseValue =
                yearOneOffsetValue * generationFactor * tariffFactor;

            const projectedExportValue =
                yearOneExportIncome * generationFactor * tariffFactor;

            const projectedBatteryValue =
                batterySavings * tariffFactor;

            const projectedBenefit =
                projectedSelfUseValue +
                projectedExportValue +
                projectedBatteryValue;

            cumulativeBenefit += projectedBenefit;

            const netPosition = cumulativeBenefit - totalInvestment;
            const roiPercent =
                totalInvestment > 0
                    ? (netPosition / totalInvestment) * 100
                    : 0;

            if (MILESTONE_YEARS.has(year)) {
                rows.push(
                    `<tr>
                        <td>${year}</td>
                        <td>${formatCurrencyPrecise(projectedBenefit)}</td>
                        <td>${formatCurrencyPrecise(cumulativeBenefit)}</td>
                        <td>${formatCurrencyPrecise(netPosition)}</td>
                        <td>${roiPercent.toFixed(1)}%</td>
                    </tr>`
                );
            }

            if (year === 5) net5 = netPosition;
            if (year === 10) net10 = netPosition;
        }

        if (outputs.roiTableBody) {
            outputs.roiTableBody.innerHTML = rows.join('');
        }

        setText(outputs.netBenefit5, formatCurrency(net5));
        setText(outputs.netBenefit10, formatCurrency(net10));
    }
    if (resetBtn) {
        resetBtn.addEventListener('click', resetDefaults);
    }

    for (const input of Object.values(inputs)) {
        if (input) {
            input.addEventListener('input', calculateSolarRoi);
        }
    }

    calculateSolarRoi();
})();