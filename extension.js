import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import St from 'gi://St';
import Meta from 'gi://Meta';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

export default class StickyNotesExtension extends Extension {
    enable() {
        console.log('[StickyNotes] enable() called');
        this._container = new St.BoxLayout({
            style: 'background-color: #fef08a; color: #1c1917; padding: 12px; border-radius: 8px;',
            reactive: true,
        });
        this._container.set_position(100, 100);
        this._container.set_size(220, 180);
        this._container.add_child(new St.Label({ text: 'Silly rat test!' }));

        global.window_group.add_child(this._container);

        this._restackId = global.display.connect('restacked', () => this._updateLayer());
        this._updateLayer();
    }

    _updateLayer() {
        // wallpaper fix? goes behind it for some reason..
        global.window_group.set_child_above_sibling(
            this._container,
            Main.layoutManager._backgroundGroup
        );

        // incase DING:
        for (const actor of global.get_window_actors()) {
            const win = actor.get_meta_window();
            if (win && win.get_window_type() === Meta.WindowType.DESKTOP) {
                global.window_group.set_child_above_sibling(this._container, actor);
            }
        }
    }

    disable() {
        if (this._restackId) {
            global.display.disconnect(this._restackId);
            this._restackId = null;
        }
        this._container?.destroy();
        this._container = null;
    }
}
