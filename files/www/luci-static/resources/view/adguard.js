'use strict';
'require view';

// LuCI Services -> AdGuard Home shortcut: bounce to the AdGuard UI
// on the same host LuCI was reached on, port 3000 (home LAN use).
return view.extend({
	render: function() {
		window.location.href = 'http://' + window.location.hostname + ':3000/';
		return E('p', {}, _('Opening AdGuard Home…'));
	},
	handleSave: null,
	handleSaveApply: null,
	handleReset: null
});
