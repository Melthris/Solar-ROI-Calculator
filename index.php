<?php

$basePath = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
if ($basePath === '/') {
    $basePath = '';
}
?>
<!DOCTYPE html>
<html lang="en">
<head> 
    <?php include __DIR__ . '/meta.php'; ?>
</head>
<body>
    <div class="page">
            <h1>Solar ROI Calculator</h1>
            <h2>Made by Jesse Sandery 2026.</h2>
            <p class="subtitle">
                You can use this to calculate the return on investment with your solar array.
            </p>
        
        <section class="layout">
            <div class="card">
                <div class="card-header">
                    <h2>System inputs</h2>
                    <p>Enter your system, tariffs, and usage assumptions to model your expected return.</p>
                </div>

                <div class="form-grid">
                    <div class="field">
                        <label for="systemSize">System size (kW)</label>
                        <input type="number" id="systemSize" min="0" step="0.1" value="6.6">
                    </div>

                    <div class="field">
                        <label for="peakSunHours">Peak sun hours</label>
                        <input type="number" id="peakSunHours" min="0" step="0.1" value="4.5">
                        <div class="hint">Used with system size to estimate daily production.</div>
                    </div>

                    <div class="field">
                        <label for="installedCost">Installed cost ($)</label>
                        <input type="number" id="installedCost" min="0" step="1" value="6500">
                    </div>

                    <div class="field">
                        <label for="efficiencyFactor">System efficiency factor</label>
                        <input type="number" id="efficiencyFactor" min="0" max="1" step="0.01" value="0.80">
                        <div class="hint">Accounts for real-world losses like heat, inverter loss, and orientation.</div>
                    </div>

                    <div class="field">
                        <label for="dailyProduction">Manual daily production (kWh)</label>
                        <input type="number" id="dailyProduction" min="0" step="0.1" value="0">
                        <div class="hint">Leave at 0 to auto-calculate from system size.</div>
                    </div>

                    <div class="field">
                        <label for="dailyUsage">Daily household usage (kWh)</label>
                        <input type="number" id="dailyUsage" min="0" step="0.1" value="18">
                    </div>

                    <div class="field">
                        <label for="importRate">Grid import rate ($/kWh)</label>
                        <input type="number" id="importRate" min="0" step="0.001" value="0.38">
                    </div>

                    <div class="field">
                        <label for="feedInTariff">Feed-in tariff ($/kWh)</label>
                        <input type="number" id="feedInTariff" min="0" step="0.001" value="0.08">
                    </div>

                    <div class="field">
                        <label for="selfConsumption">Self-consumption (%)</label>
                        <input type="number" id="selfConsumption" min="0" max="100" step="1" value="45">
                        <div class="hint">The share of solar use directly.</div>
                    </div>

                    <div class="field">
                        <label for="priceIncrease">Elec price increase (% p.a.)</label>
                        <input type="number" id="priceIncrease" min="0" step="0.1" value="3">
                    </div>

                    <div class="field">
                        <label for="degradation">Panel degradation (% p.a.)</label>
                        <input type="number" id="degradation" min="0" step="0.1" value="0.5">
                    </div>

                    <div class="field">
                        <label for="batteryCost">Optional battery cost ($)</label>
                        <input type="number" id="batteryCost" min="0" step="1" value="0">
                    </div>

                    <div class="field full">
                        <label for="batterySavings">Optional extra battery savings per year ($)</label>
                        <input type="number" id="batterySavings" min="0" step="1" value="0">
                        <div class="hint">Simple battery placeholder rather than full dispatch modelling.</div>
                    </div>
                </div>

                <div class="actions">
                    <button class="secondary" id="resetBtn" type="button">Reset defaults</button>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h2>Results</h2>
                    <p>See first-year performance, payback period, and multi-year return projections.</p>
                </div>

                <div class="results">
                    <div class="summary-grid">
                        <div class="stat good">
                            <div class="stat-label">Annual savings + earnings</div>
                            <div class="stat-value" id="annualBenefit">$0</div>
                        </div>
                        <div class="stat warn">
                            <div class="stat-label">Simple payback period</div>
                            <div class="stat-value" id="paybackYears">N/A</div>
                        </div>
                        <div class="stat">
                            <div class="stat-label">5-year net benefit</div>
                            <div class="stat-value" id="netBenefit5">$0</div>
                        </div>
                        <div class="stat">
                            <div class="stat-label">10-year net benefit</div>
                            <div class="stat-value" id="netBenefit10">$0</div>
                        </div>
                    </div>

                    <div class="sub-panels">
                        <div class="panel">
                            <div class="panel-header">
                                <h3>Year 1 performance</h3>
                                <p>Breakdown of generation, self-use, export, and total first-year value.</p>
                            </div>
                            <div class="metrics">
                                <div class="metric">
                                    <span>Daily production used</span>
                                    <strong id="effectiveDailyProduction">0 kWh</strong>
                                </div>
                                <div class="metric">
                                    <span>Yearly generation</span>
                                    <strong id="yearlyGeneration">0 kWh</strong>
                                </div>
                                <div class="metric">
                                    <span>Solar self-consumed</span>
                                    <strong id="selfUsedKwh">0 kWh</strong>
                                </div>
                                <div class="metric">
                                    <span>Solar exported</span>
                                    <strong id="exportedKwh">0 kWh</strong>
                                </div>
                                <div class="metric">
                                    <span>Grid power offset</span>
                                    <strong id="gridOffsetValue">$0</strong>
                                </div>
                                <div class="metric">
                                    <span>Export income</span>
                                    <strong id="exportIncome">$0</strong>
                                </div>
                                <div class="metric">
                                    <span>Total upfront investment</span>
                                    <strong id="totalInvestment">$0</strong>
                                </div>
                            </div>
                        </div>

                        <div class="panel">
                            <div class="panel-header">
                                <h3>Multi-year ROI</h3>
                                <p>Projected benefits accounting for panel degradation and power price growth.</p>
                            </div>
                            <div class="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Year</th>
                                            <th>Projected benefit</th>
                                            <th>Cumulative benefit</th>
                                            <th>Net position</th>
                                            <th>ROI</th>
                                        </tr>
                                    </thead>
                                    <tbody id="roiTableBody"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div class="footnote">
                        These are all estimates/basic calculations and do not factor in your personal circumstances.
                </div>
            </div>
        </section>
    </div>
</body>
</html>
