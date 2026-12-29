/** Size of the interface on the device's screen, in CSS pixels. Kept apart so pages can use it without loading 3D code. */
export const SCREEN = { width: 960, height: 608, radius: 26 };
/** Screen width in 3D units. The HTML and the 3D screen share this one scale, so text is never stretched. */
export const W = 3;
export const PX = SCREEN.width / W;
export const H = SCREEN.height / PX;
export const RADIUS = SCREEN.radius / PX;
/** Black glass around the screen (2.7% of its width, a little more below) and the metal rim outside it. */
export const BEZEL = 0.08;
export const CHIN = 0.13;
export const RIM = 0.022;
/** How far the screen sits behind the glass: about 1 mm on a 30 cm laptop. */
export const INSET = 0.01;
/** World height the camera sees at the device's distance. */
export const VIEW = 4;
