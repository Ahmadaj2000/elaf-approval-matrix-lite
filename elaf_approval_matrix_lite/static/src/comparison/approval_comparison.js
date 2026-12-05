odoo.define("elaf_approval_matrix_lite.Comparison", function (require) {
    "use strict";

    // Odoo 14: OWL 1 component mounted by a legacy client action (OwlClientAction);
    // server calls through this.rpc, actions through the legacy do_action event.
    const core = require("web.core");
    const { OwlClientAction, ServicesMixin } = require("elaf_approval_matrix_lite.OwlClientAction");

    const { Component } = owl;
    const { onWillStart, useState } = owl.hooks;

    class ElafApprovalComparison extends Component {
        setup() {
            this.state = useState({ loading: true, error: null, data: null });
            onWillStart(() => this.load());
        }

        async load() {
            this.state.loading = true;
            this.state.error = null;
            try {
                this.state.data = await this.ormCall("elaf.approval.request", "get_edition_comparison", []);
            } catch (e) {
                this.state.error = (e && e.data && e.data.message) || (e && e.message) || String(e);
            } finally {
                this.state.loading = false;
            }
        }

        isBool(value) {
            return value === true || value === false;
        }

        openDashboard() {
            this.doAction("elaf_approval_matrix_lite.elaf_approval_dashboard_action");
        }
    }

    Object.assign(ElafApprovalComparison.prototype, ServicesMixin);
    ElafApprovalComparison.template = "elaf_approval_matrix_lite.Comparison";

    const ElafApprovalComparisonAction = OwlClientAction.extend({ Component: ElafApprovalComparison });
    core.action_registry.add("elaf_approval_matrix_lite.comparison", ElafApprovalComparisonAction);

    return { ElafApprovalComparison, ElafApprovalComparisonAction };
});
