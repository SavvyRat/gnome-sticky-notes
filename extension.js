import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import St from 'gi://St';
import Meta from 'gi://Meta';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';
import Clutter from 'gi://Clutter';

let clicked = false;

export default class StickyNotesExtension extends Extension {
    enable() {
        console.log('[StickyNotes] enable() called');

        this._container = new St.BoxLayout({
            orientation: Clutter.Orientation.VERTICAL,
            style: 'background-color: #fef08a; color: #1c1917; border-radius: 8px;',
            reactive: true,
        });

        this._body = new St.BoxLayout({
            x_expand: true,
            y_expand: true,
            style: 'padding: 12px;',
        });

        this._header = new St.BoxLayout({
            reactive: true,
            x_expand: true,
            style: 'background-color: #fde047; height: 20px; border-radius: 8px 8px 0 0; padding: 4px 8px;',
        });

        this._textBox = new St.Entry({
            hint_text: 'Yap yap yap...',
            can_focus: true,
            track_hover: true,
            //style_class: 'search-entry',
        })

        this._container.set_position(100, 100);
        this._container.set_size(220, 180);

        this._container.add_child(this._header);
        this._container.add_child(this._body);
        //this._body.add_child(new St.Label({ text: 'Silly rat test!' }));
        this._body.add_child(this._textBox);


        this._header.connect('button-press-event', (actor, event) => {
            console.log("Click!");

            const [mouse_x, mouse_y] = event.get_coords();
            const [note_x, note_y] = this._container.get_position();

            this._x_offset = mouse_x - note_x;
            this._y_offset = mouse_y - note_y;

            clicked = true;
        });
        this._header.connect('motion-event', (actor, event) => {
            if(clicked==true) {
                console.log("Drag!");

                const [mouse_x, mouse_y] = event.get_coords();
                
                this._container.set_position(Math.round(mouse_x - this._x_offset), Math.round(mouse_y - this._y_offset));
            }
        });
        this._header.connect('button-release-event', (actor, event) => {
            console.log("Release!");
            clicked = false;
            
        });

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
