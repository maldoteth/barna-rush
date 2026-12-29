# Street light in Barca

Three.js owns the WebGL2 context, scene graph, draw submission and resource lifetime. The city owns the rendering passes, surface buffers, exposure and history. The new pass in [indirect.js](../src/light/indirect.js) uses GLSL ES 3.00 and reads the scene at linear HDR values.

## Local bounce

After the depth prepass and ambient shade filter, the original half-resolution shade target is available until motion blur. Use those four half-floats for the change in RGB radiance and eye-space depth. A rotating disc of 6, 10 or 16 samples follows the projection and a radius measured in metres. Only surfaces facing each other contribute colour. Cap the contribution from a bright sign. Reduce contact shade when the longer-range shade pass is already running.

Where supported, a [WebGL2 timer](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) samples just the indirect draw. Two measurements above 2.2 ms reduce the count by two taps. Five below 1.1 ms restore a pair. It never waits on the current frame and keeps no more than one query outstanding. The default counts remain in effect on devices without the extension.

At full resolution, gather four taps with depth rejection before reflections and air. If they all miss, preserve the original colour. The ordinary temporal pass integrates different directions over successive frames. Film and split underground cameras bypass this pass. It sees only the surfaces visible to the camera. It cannot infer a building behind the viewer or replace a sun shadow map.

[Contact shadows](../src/light/contact.js) supply the missing footprint below the player on street materials. Shoes use the two ankle-to-toe segments, with reduced weight while airborne. Cars use the current wheel loads, track, wheelbase and chassis dimensions. The coordinates match the road before the city elevation is applied.

## Hair and fabric

[Hair lighting](../src/hero/groom.js) samples the surface area of the hair cards into a temporary 32³ field. The [strand light integral](../src/vendor/humanoit/strand-light.js) comes from [Humanoit](https://github.com/azakhary/humanoit/blob/c4ebe8837b0713fc2cd6ee58fae908f007265278/src/hair-studio/strand-light.js), under its [MIT licence](../public/licenses/humanoit.txt). No extra assets are required.

Keep four bytes per vertex across the two head detail levels. The first pair controls root density and light reaching skin. The last two encode slopes at loose edges. The field stays attached to the neutral pose through the salon and helmet deformations. It approximates transparent sheet coverage by area and cannot simulate each fibre. Short hair without cards keeps the original painted flow. Loose tips trail the shoulders and footfalls. Jacket and trouser highlights pick up the dry fabric dye and lose that tint in rain.

## Check the result

The compiled city check uses WebGL2 in Chrome. It takes two readings from the same HDR inputs with only the indirect contribution switched on and off. It checks linked groom attributes and nonempty hair data, renders both leads, walks through shops and records the drive. The light city readings include the readback fence and software rasterization. A desktop graphics card needs a separate frame-time measurement.
