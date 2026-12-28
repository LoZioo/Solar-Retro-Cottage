part = "exploded";

tab_w = 191;
tab_h = 116.5;
tab_r = 12;
tab_t = 12.1;
side_h = 7.76;

screen_w = 152.92;
screen_h = 87.16;
screen_left = 19.5;
screen_top = 15.3;

power_top = 28.3;
usb_top = 52.3;
dc_top = 65.5;
dc_z = 3.6 + 3.05 / 2;
power_z = 5.5;
usb_z = 5.4;

camera_right = 10.1;
camera_top = 8.1;

plug_out = 12.5;
plug_d = 11.3;
plug_len = 35.5;
cable_w = 5;

wall = 2.4;
bezel = 2.4;
plate = 2.5;
gap = 0.5;
rear_gap = 6;
right_gap = 13.5;
screw_d = 2.4;
screw_head_d = 4.4;
screw_head_depth = 1.5;
insert_d = 3;
insert_len = 4;
wall_screw_d = 4.2;
wall_screw_head = 8.5;

button_w = 6;
button_h = 4;
button_flange = 10;
button_proud = 2;
button_travel = 1.6;
power_surface = 0.44;

logo_h = 24;
logo_depth = 0.64;
logo_grow = 0.2;

test_bezel = 0.64;
test_rim = 2;
test_wall = 1.2;
test_bar = 3;

$fn = 48;
eps = 0.01;

x0 = -gap;
x1 = tab_w + right_gap;
y0 = -gap;
y1 = tab_h + gap;
depth = tab_t + rear_gap;

tab_xs = [40, 150];
tab_wide = 14;
tab_deep = 6;
screw_z = -(tab_t + 0.5 + depth) / 2;

button_tip = tab_w + power_surface + 0.3;
button_end = x1 + wall + button_proud;
guide_x1 = x1 - 2 - button_travel;
guide_x0 = guide_x1 - 3;

function from_top(d) = tab_h - d;

screen_y0 = from_top(screen_top + screen_h);
screen_y1 = from_top(screen_top);

module rounded(ax, ay, bx, by, r) {
	translate([ax + r, ay + r])
		offset(r = r)
			square([bx - ax - 2 * r, by - ay - 2 * r]);
}

module box(ax, ay, az, bx, by, bz) {
	translate([ax, ay, az])
		cube([bx - ax, by - ay, bz - az]);
}

module right_slot(top, z, width, height) {
	box(x1 - 1, from_top(top) - width / 2, z - height / 2, x1 + wall + 1, from_top(top) + width / 2, z + height / 2);
}

module power_button() {
	linear_extrude(button_h)
		union() {
			translate([button_tip, -button_w / 2])
				square([button_end - button_tip, button_w]);
			translate([x1 - 2, -button_flange / 2])
				square([2, button_flange]);
		}
}

module placed_button() {
	translate([0, from_top(power_top), -power_z - button_h / 2])
		power_button();
}

module logo() {
	translate([(screen_left + screen_w + 0.5 + bezel + x1 + wall) / 2, (screen_y0 + screen_y1) / 2, bezel - logo_depth])
		linear_extrude(logo_depth + 1)
			offset(delta = logo_grow)
				resize([0, logo_h], auto = true)
					import("logo.svg", center = true);
}

module front_part() {
	difference() {
		translate([0, 0, -depth - plate])
			linear_extrude(depth + plate + bezel)
				rounded(x0 - wall, y0 - wall, x1 + wall, y1 + wall, tab_r + wall);
		translate([0, 0, -depth - plate - 1])
			linear_extrude(depth + plate + 1)
				rounded(x0, y0, x1, y1, tab_r);

		hull() {
			box(screen_left - 0.5, screen_y0 - 0.5, -eps,
				screen_left + screen_w + 0.5, screen_y1 + 0.5, eps);
			box(screen_left - 0.5 - bezel, screen_y0 - 0.5 - bezel, bezel - eps,
				screen_left + screen_w + 0.5 + bezel, screen_y1 + 0.5 + bezel, bezel + eps);
		}

		logo();

		translate([tab_w - camera_right, from_top(camera_top), -1])
			cylinder(d = 6, h = bezel + 2);

		intersection() {
			box(tab_w, y0, -eps, tab_w + plug_out + 0.5, from_top(dc_top) + plug_d / 2 + 1, max(0, plug_d / 2 - dc_z) + 0.4);
			translate([0, 0, -1])
				linear_extrude(bezel + 2)
					rounded(x0, y0, x1, y1, tab_r);
		}

		right_slot(power_top, -power_z, button_w + 0.6, button_h + 0.6);
		right_slot(usb_top, -usb_z, 13, 8);

		box(tab_w + plug_out / 2 - cable_w / 2, y0 - wall - 1, -depth - plate - 1,
			tab_w + plug_out / 2 + cable_w / 2, y0 + 5, -dc_z + cable_w / 2);

		for (x = tab_xs, y = [y0 - wall - 1, y1 - 1])
			translate([x, y, screw_z])
				rotate([-90, 0, 0])
					cylinder(d = screw_d, h = wall + 2);

		for (x = tab_xs) {
			translate([x, y0 - wall - 1, screw_z])
				rotate([-90, 0, 0])
					cylinder(d = screw_head_d, h = screw_head_depth + 1);
			translate([x, y1 + wall - screw_head_depth, screw_z])
				rotate([-90, 0, 0])
					cylinder(d = screw_head_d, h = screw_head_depth + 1);
		}

		for (x = [60 : 8 : 132])
			box(x, y0 - wall - 1, -depth, x + 3, y1 + wall + 1, -depth + 9);

		for (y = [21 : 8 : 93])
			box(x0 - wall - 1, y, -depth, x0 + 1, y + 3, -depth + 9);
	}

	box(tab_w + 0.3, from_top(20), -side_h, x1 + eps, from_top(12), eps);
}

module back_part() {
	play = 0.3;

	difference() {
		translate([0, 0, -depth - plate])
			linear_extrude(plate)
				rounded(x0 + play, y0 + play, x1 - play, y1 - play, tab_r - play);

		for (x = [22, tab_w - 22], y = [22, tab_h - 22])
			translate([x, y, -depth - plate - eps]) {
				cylinder(d = wall_screw_d, h = plate + 2 * eps);
				translate([0, 0, plate - 2])
					cylinder(d1 = wall_screw_d, d2 = wall_screw_head, h = 2 + 2 * eps);
			}

		for (x = [55 : 10 : 135])
			box(x, 30, -depth - plate - 1, x + 4, tab_h - 30, -depth + 1);
	}

	for (x = [40, tab_w - 40], y = [20, tab_h - 45])
		box(x - 6, y - 3, -depth - eps, x + 6, y + 3, -tab_t - 0.3);

	difference() {
		box(guide_x0, from_top(power_top) - 6, -depth - eps, guide_x1, from_top(power_top) + 6, -power_z + button_h / 2);
		box(guide_x0 - 1, from_top(power_top) - button_w / 2 - 0.3, -power_z - button_h / 2 - 0.3,
			guide_x1 + 1, from_top(power_top) + button_w / 2 + 0.3, 1);
	}

	translate([guide_x0, from_top(power_top) + 1.5, -depth - eps])
		rotate([90, 0, 0])
			linear_extrude(3)
				polygon([[eps, 0], [-4.5, 0], [eps, 9]]);

	for (x = tab_xs, side = [0, 1])
		difference() {
			box(x - tab_wide / 2, side ? y1 - play - tab_deep : y0 + play, -depth - eps,
				x + tab_wide / 2, side ? y1 - play : y0 + play + tab_deep, -tab_t - 0.5);
			translate([x, side ? y1 - play - tab_deep - 1 : y0 + play - 1, screw_z])
				rotate([-90, 0, 0])
					cylinder(d = screw_d, h = tab_deep + 2);
			translate([x, side ? y1 - play - insert_len - 0.5 : y0 + play - 1, screw_z])
				rotate([-90, 0, 0])
					cylinder(d = insert_d, h = insert_len + 1.5);
		}
}

module test_outline() {
	cx = screen_left + screen_w / 2;
	cy = (screen_y0 + screen_y1) / 2;

	difference() {
		rounded(x0 - test_wall, y0 - test_wall, x1 + test_wall, y1 + test_wall, tab_r + test_wall);
		rounded(x0 + 0.8, y0 + 0.8, x1 - 0.8, y1 - 0.8, tab_r - 0.8);
	}
	translate([screen_left - 2.5, screen_y0 - 2.5])
		square([screen_w + 5, screen_h + 5]);
	translate([tab_w - camera_right, from_top(camera_top)])
		circle(d = 9);
	hull() {
		translate([tab_w - camera_right, from_top(camera_top)])
			circle(d = test_bar);
		translate([screen_left + screen_w, screen_y1])
			circle(d = test_bar);
	}
	translate([screen_left + screen_w, from_top(power_top) - button_w / 2])
		square([x1 - screen_left - screen_w, button_w]);
	translate([screen_left + screen_w, from_top(20)])
		square([x1 - screen_left - screen_w, 8]);
	translate([x0 - 0.5, cy - test_bar / 2])
		square([x1 - x0 + 1, test_bar]);
	translate([cx - test_bar / 2, y0 - 0.5])
		square([test_bar, y1 - y0 + 1]);
}

module test_part() {
	render(convexity = 10)
	intersection() {
		front_part();
		translate([0, 0, -depth])
			linear_extrude(depth + bezel)
				rounded(x0 - test_wall, y0 - test_wall, x1 + test_wall, y1 + test_wall, tab_r + test_wall);
		union() {
			box(x0 - wall, y0 - wall, -test_rim, x1 + wall, y1 + wall, 0);
			linear_extrude(test_bezel)
				test_outline();
			box(x1 - eps, from_top(60), -10.6, x1 + wall, from_top(22), 0);
		}
	}

	box(guide_x0, from_top(power_top) - button_w / 2, -power_z + button_h / 2 + 0.3,
		guide_x1, from_top(power_top) + button_w / 2, eps);
}

module tablet() {
	color("#333333")
		translate([0, 0, -tab_t])
			linear_extrude(tab_t)
				rounded(0, 0, tab_w, tab_h, tab_r);
	color("#3a7bd5")
		box(screen_left, screen_y0, 0, screen_left + screen_w, screen_y1, 0.1);
	color("#d9480f")
		translate([tab_w + plug_out / 2, from_top(dc_top), -dc_z])
			rotate([90, 0, 0])
				cylinder(d = plug_d, h = plug_len);
}

if (part == "test")
	translate([0, tab_h, test_bezel])
		rotate([180, 0, 0])
			test_part();
else if (part == "button")
	power_button();
else if (part == "front")
	translate([0, tab_h, bezel])
		rotate([180, 0, 0])
			front_part();
else if (part == "back")
	translate([0, 0, depth + plate])
		back_part();
else {
	exploded = part == "exploded";
	spacing = 25;
	back_z = exploded ? depth + plate : 0;
	tablet_z = exploded ? back_z - power_z + button_h / 2 + spacing + tab_t : 0;
	button_z = exploded ? tablet_z + plug_d / 2 - dc_z + spacing + power_z + button_h / 2 : 0;
	front_z = exploded ? button_z - power_z + button_h / 2 + spacing + depth + plate : 0;

	translate([0, 0, front_z])
		color("#e8e2d8")
			front_part();
	translate([0, 0, tablet_z])
		tablet();
	translate([0, 0, button_z])
		color("#2f9e44")
			placed_button();
	translate([0, 0, back_z])
		color("#8a9aa9")
			back_part();

	if (exploded)
		translate([x1 - x0 + 2 * wall + 20, tab_h, test_bezel])
			rotate([180, 0, 0])
				color("#3f9aa0")
					test_part();
}
