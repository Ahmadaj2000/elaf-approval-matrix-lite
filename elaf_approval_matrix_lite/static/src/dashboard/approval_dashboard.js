odoo.define("elaf_approval_matrix_lite.Dashboard", function (require) {
    "use strict";

    // Odoo 14: OWL 1 component mounted by a legacy client action (OwlClientAction);
    // server calls through this.rpc, actions through the legacy do_action event.
    const core = require("web.core");
    const { OwlClientAction, ServicesMixin } = require("elaf_approval_matrix_lite.OwlClientAction");

    const _t = core._t;

    const { Component } = owl;
    const { onWillStart, useState } = owl.hooks;

    class ElafApprovalDashboard extends Component {
        setup() {
            this.state = useState({ loading: true, error: null, data: null, period: 30 });
            onWillStart(() => this.load());
        }

        async load() {
            this.state.loading = true;
            this.state.error = null;
            try {
                this.state.data = await this.ormCall("elaf.approval.request", "get_dashboard_data", [
                    { period: this.state.period },
                ]);
            } catch (e) {
                this.state.error = (e && e.data && e.data.message) || (e && e.message) || String(e);
            } finally {
                this.state.loading = false;
            }
        }

        onPeriodChange(ev) {
            this.state.period = parseInt(ev.target.value, 10);
            this.load();
        }

        get usage() {
            return this.state.data && this.state.data.usage;
        }

        get usageBarStyle() {
            return `width: ${this.usage ? this.usage.pct : 0}%`;
        }

        openKpi(kpi) {
            this.doAction({
                type: "ir.actions.act_window",
                name: kpi.label,
                res_model: "elaf.approval.request",
                views: [
                    [false, "list"],
                    [false, "form"],
                ],
                domain: kpi.domain,
                target: "current",
            });
        }

        onKpiKey(kpi, ev) {
            if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                this.openKpi(kpi);
            }
        }

        openRequest(id) {
            this.doAction({
                type: "ir.actions.act_window",
                res_model: "elaf.approval.request",
                res_id: id,
                views: [[false, "form"]],
                target: "current",
            });
        }

        openMyPending() {
            this.doAction({
                type: "ir.actions.act_window",
                name: _t("My Pending Requests"),
                res_model: "elaf.approval.request",
                views: [
                    [false, "list"],
                    [false, "form"],
                ],
                domain: this.state.data.my_pending_domain,
            });
        }

        openRules() {
            this.doAction("elaf_approval_matrix_lite.elaf_approval_rule_action");
        }

        openPurchase() {
            this.doAction("purchase.purchase_rfq");
        }

        openComparison() {
            this.doAction("elaf_approval_matrix_lite.elaf_approval_comparison_action");
        }
    }

    Object.assign(ElafApprovalDashboard.prototype, ServicesMixin);
    ElafApprovalDashboard.template = "elaf_approval_matrix_lite.Dashboard";

    const ElafApprovalDashboardAction = OwlClientAction.extend({ Component: ElafApprovalDashboard });
    core.action_registry.add("elaf_approval_matrix_lite.dashboard", ElafApprovalDashboardAction);

    return { ElafApprovalDashboard, ElafApprovalDashboardAction };
});
