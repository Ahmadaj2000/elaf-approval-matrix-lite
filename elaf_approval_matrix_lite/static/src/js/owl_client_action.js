odoo.define("elaf_approval_matrix_lite.OwlClientAction", function (require) {
    "use strict";

    /**
     * Odoo 14: the legacy action manager only runs AbstractAction widgets. This adapter
     * mounts an OWL 1 component (dashboard, comparison, control tower) inside one.
     * The component gets the action as prop, calls the server with this.rpc (OWL 1
     * extension of the legacy web client) and opens actions with
     * this.trigger("do-action", {action}), which ComponentWrapper turns into the legacy
     * do_action event.
     */
    const AbstractAction = require("web.AbstractAction");
    const { ComponentWrapper } = require("web.OwlCompatibility");

    const OwlClientAction = AbstractAction.extend({
        /** Set by the subclass: the OWL component to mount. */
        Component: null,

        init(parent, action) {
            this._super(...arguments);
            this.action = action;
        },

        async start() {
            await this._super(...arguments);
            this.componentWrapper = new ComponentWrapper(this, this.Component, { action: this.action });
            await this.componentWrapper.mount(this.el.querySelector(".o_content") || this.el);
        },
    });

    /**
     * Helpers shared by the OWL components: legacy equivalents of the orm and action
     * services used by the 15.0 code.
     */
    const ServicesMixin = {
        ormCall(model, method, args, kwargs) {
            return this.rpc({ model, method, args: args || [], kwargs: kwargs || {} });
        },
        doAction(action, options) {
            this.trigger("do-action", { action, options: options || {} });
        },
    };

    return { OwlClientAction, ServicesMixin };
});
