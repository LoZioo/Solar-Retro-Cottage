# Tablet Wall Cases

This folder holds the 3D models of the wall cases for the dashboard tablets.

## Tablets

Each tablet has its own model and section.

| Tablet | Model | Section |
|---|---|---|
| Miia MT-700A | `miia.scad` | [Miia MT-700A](#miia-mt-700a) |

## Design Rules

Walls are 2 mm thick in every case, including the front face and the wall plate.

## Files

Every file of a tablet starts with its short name, such as `miia`. The logo in `logo.svg` is shared.

| File | Content |
|---|---|
| `<tablet>.scad` | OpenSCAD source of every part |
| `<tablet>-test.stl` | Thin frame to check the measurements |
| `<tablet>-front.stl` | Front frame |
| `<tablet>-back.stl` | Wall plate |
| `<tablet>-button.stl` | Plunger for a tablet button, if needed |

## Export

The STL files do not update on their own. After changing a model, export each part again from this folder. The values of `part` are `test`, `button`, `front`, and `back`:

```bash
openscad -D 'part="front"' -o miia-front.stl miia.scad
```

## Print Settings

These are starting values for an Ender 3 with a 0.4 mm nozzle and PLA. The setting names are the ones used by Cura.

| Part | `Layer Height` | `Wall Line Count` | `Infill Density` |
|---|---|---|---|
| Test frame | 0.32 mm | 3 | 15% |
| Button | 0.2 mm | 3 | 100% |
| Front frame | 0.32 mm | 3 | 20% |
| Wall plate | 0.32 mm | 3 | 20% |

The following settings apply to all parts.

| Setting | Value |
|---|---|
| `Printing Temperature` | 200 to 210 °C, or as stated on the spool |
| `Build Plate Temperature` | 60 °C |
| `Top Layers` and `Bottom Layers` | 4 |
| `Generate Support` | Off |
| `Build Plate Adhesion Type` | `Skirt`, or `Brim` if the corners lift |

The STL files are already oriented. Do not rotate them: the front prints with the bezel on the bed, and the wall plate prints flat.

PLA softens in heat. Use PETG if the wall gets direct sun.

## Test Print

Print the test frame and the button first. Let the bed cool, then place the tablet in the frame with the screen facing down. The heat of the bed can damage the battery.

Remove the frame and lay it over the tablet to check the screen window and the camera hole. The frame is very thin, so handle it with care.

## Adding a Tablet

1. Measure the tablet: body, thickness, screen margins, ports, buttons, camera, and power plug.
2. Copy an existing model to `<tablet>.scad` and set its parameters. Check the features that depend on the shape of the tablet.
3. Print the test frame and correct the measurements.
4. Export the parts, add a row to the tablet table, and add a section for the tablet.

## Miia MT-700A

This case holds the tablet on a wall in landscape, with the logo side up front and the ports on the right. It has not been test printed yet.

### Test Checks

With `miia-test.stl` and `miia-button.stl`, check the outline, the corners, the ports, the plug, the power button, the screen window, and the camera hole.

### Hardware

The case needs the parts below.

| Quantity | Part | Use |
|---|---|---|
| 4 | M2 heat-set insert, 4 mm long, 3.2 mm outer diameter | Wall plate |
| 4 | M2 x 6 screw | Front to wall plate |
| 4 | 4 x 35 mm countersunk screw with 6 mm wall plug | Wall plate to wall |
| As needed | Thin foam | On the pads behind the tablet |

Choose wall plugs that suit the wall. Drywall needs its own type.

### Assembly

1. Push the inserts into the four blocks of the wall plate, from the outer side, with a soldering iron.
2. Fix the wall plate to the wall. The holes are 147 mm apart horizontally and 72.5 mm vertically.
3. Stick the foam on the pads.
4. Put the button in its hole from inside the front frame.
5. Plug the power cable into the tablet. The plug cannot be inserted once the tablet is in the frame.
6. Place the tablet with its plug in the front frame, and lead the cable through the bottom slot.
7. Close the front frame on the wall plate, guiding the button into the fork.
8. Fit the four M2 screws at the top and bottom.

The volume buttons cannot be reached while the plug is in. Use the on-screen controls instead.
