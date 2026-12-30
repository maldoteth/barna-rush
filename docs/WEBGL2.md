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

A pedestrian picks up water in a shower and dries slowly afterwards. The crowd shares a weather history. A shoulder gathers more water than a sleeve hanging down. Wet cloth absorbs more diffuse light, while wet hair reflects a narrower highlight. The pavement pair holds the pose, camera and sunlight steady and changes only the water held in these materials.

## Distant surfaces

The horizon worker uses the same full grid for planting trees and finding road edges in both cities. Light sends a filtered landscape map at half the width. The last rows repeat to keep the size divisible by four. The shader compensates for that padding so water and vegetation stay registered to the original road map. Distant lamps, colour and sun shadows use a 2048 wide grid in Light.

Two WebGL2 colour attachments share a single depth test for each view of a distant tree. One holds colour and coverage, the other normal and shade. Both use the same four samples per pixel. Light uses 128 pixels per view, Full uses 256. Trees near the camera keep their geometry.

## Check the result

The compiled city check uses WebGL2 in Chrome. It takes two readings from the same HDR inputs with only the indirect contribution switched on and off. It checks linked groom attributes and nonempty hair data, renders both leads, walks through shops and records the drive. The light city readings include the readback fence and software rasterization. A desktop graphics card needs a separate frame-time measurement.

The opening trace counts requested WebGL buffer storage, renderbuffers and immutable textures through the first draw. These figures are estimates. Mutable textures, driver copies, shader memory and the browser compositor are outside the trace. The hooks run only in the hosted test and are removed before the first ride.
