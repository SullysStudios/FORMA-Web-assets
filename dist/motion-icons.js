const MotionIcons = (() => {
// Each layer is [paint][motion[:delay in tenths]] geometry.
// Paint: + accent stroke, ~ washed accent, * solid accent, default ink.
// Geometry: o circle, b rounded box, otherwise SVG path data in a 48-unit square.
// Only this bundled artwork is parsed. User settings never enter the drawing syntax.
const drawings = `
#File handling
Cloud restore|A downward arrow passes through the cloud’s open base, distinguishing a backup restore from an upload.|M14 36H12A9 9 0 0 1 11 18A13 13 0 0 1 36 21A8 8 0 0 1 36 37H34|+down M24 19V39M17 32L24 39L31 32
Sealed archive|A lid settles onto the box before the handle appears, giving bulk archiving a clear end point.|M9 17V39H39V17|~down b5 8 38 9 2|+draw:2 M20 25H28
Split document|Two sheets peel away from a shared seam to preview exactly what a PDF split will produce.|left M20 8H6V40H20Z|~right M28 8H42V40H28Z|+draw M24 6V10M24 16V20M24 26V30M24 36V40
Folder merge|Two paths converge inside one folder, showing where combined imports will land before the user commits.|M5 13Q5 9 9 9H19L24 14H39Q43 14 43 18V36Q43 40 39 40H9Q5 40 5 36Z|+draw M14 21L24 28L34 21M24 28V34
Offline copy|A tick writes itself over a folded page so a traveller can spot a locally saved ticket without a network indicator.|M24 41H9V7H27L37 17V23M27 7V17H37M16 24H23|+draw M26 34L31 39L42 27
Recover draft|A curved return stroke sweeps around a short paragraph, tying undo to the missing draft rather than the entire session.|M16 17H32M16 24H28M16 31H24|+draw M8 14A18 18 0 1 1 7 31M8 5V14H17
Pin version|The pin dips into a revision line, letting editors mark a stable checkpoint without implying a permanent lock.|M6 39H18M28 39H42|~down M16 7H32L30 18L36 25H12L18 18Z|+grow M24 25V40
Quarantine file|A dashed boundary closes around a warning mark, explaining why a suspect attachment is isolated but still recoverable.|draw M6 16V9H15M33 9H42V16M42 32V39H33M15 39H6V32|+pulse M24 15V26|*pop o24 32 1
Remove duplicate|The rear sheet slides behind the original as a minus appears, making clear that one copy survives cleanup.|left M10 31H6V6H30V10|b15 15 26 27 4|+draw:2 M22 28H34
External volume|A drive seats against its base and its activity lamp lights up, giving an import picker a recognisable device cue.|down M6 30L12 10H36L42 30|b6 28 36 11 4|*pop:3 o34 33.5 1|+draw M12 34H21
#Account security
Passkey match|A key bit turns beneath a circular head, giving passwordless sign-in a physical confirmation gesture.|o17 17 11|*pop o14 14 1.5|+tilt M25 25L41 41M32 32L37 27M38 38L42 34
Trusted device|A shield grows from the phone corner so the trust decision reads as specific to this device.|M20 42H12Q8 42 8 38V10Q8 6 12 6H30Q34 6 34 10V17M18 11H24M16 36H19|~pop M33 22L43 26Q43 38 33 42Q23 38 23 26Z|+draw:3 M29 31L32 34L37 28
Session expiry|The last grain drops through an hourglass waist, drawing attention to a renewal prompt without a persistent countdown.|M11 7H37M11 41H37M14 7C14 22 34 26 34 41M34 7C34 22 14 26 14 41|*down o24 26 1|~pop:3 M19 37L24 33L29 37Z
Privacy shutter|A diagonal shutter crosses the eye while its pupil contracts, clarifying that a sensitive balance is hidden.|M5 24Q24 0 43 24Q24 48 5 24Z|pulse o24 24 6|+draw M8 8L40 40
Face framing|A scan line passes between fixed brackets so people can align their face before capture.|M6 17V7H16M32 7H42V17M42 31V41H32M16 41H6V31M18 17V20M30 17V20M19 30Q24 34 29 30|+scan M11 24H37
Two step entry|The second half of a paired code lights after the first, hinting that another verification step follows.|b5 13 38 22 6|pop M12 23V25M18 23V25|+pop:3 M30 23V25M36 23V25|M24 18V30
Revoke access|A bar drops between two halves of a link to show administrators exactly what a revocation breaks.|left M18 15H14A9 9 0 0 0 14 33H18M12 24H19|right M30 15H34A9 9 0 0 1 34 33H30M29 24H36|+draw M27 7L21 41
Vault unlock|A raised shackle leaves a deliberate gap above the vault so an open state is readable even without colour.|b9 21 30 21 5|+up M15 21V14A9 9 0 1 1 33 14|*pop o24 30 2|M24 32V35
Recovery codes|A perforated strip separates from a sheet, suggesting that backup codes belong somewhere away from this screen.|M8 26V7H40V26M15 14H20M26 14H33M15 21H23M29 21H33|+down M8 32V41H40V32M8 32H12M18 32H22M28 32H32M38 32H40
Sign out everywhere|An exit arrow travels beyond both screens, distinguishing a global session reset from closing one tab.|M20 34H6V9H36V15M12 40H20|b25 20 16 22 3|+right M14 26H32M27 21L32 26L27 31
#Messages
Scheduled send|A clock hand swings over an envelope to reassure writers that a composed message is waiting for its time slot.|M22 36H5V10H40V19M6 11L22 24L39 11|~pop o33 32 10|+tilt:2 M33 26V32L37 35
Thread reply|A branch draws from the parent bubble to a smaller response, keeping a nested conversation distinct from a new post.|M6 21V7H32V21H16L10 26V21Z|+draw M10 31V37H18|~pop:3 b23 27 19 14 4
Voice note|Uneven bars rise between two end stops, giving an audio attachment a visible rhythm even with sound muted.|M6 22V26M42 22V26|+pulse M12 16V32M30 17V31|+pulse:2 M18 7V41M36 12V36|+pulse:4 M24 13V35
Quiet channel|A crescent settles inside a speech bubble, suggesting notifications are asleep while conversation remains available.|M9 34Q5 34 5 29V12Q5 7 10 7H38Q43 7 43 12V29Q43 34 38 34H22L12 42V34Z|~tilt M23 13A8 8 0 1 0 32 24Q22 25 23 13Z
Mention alert|A tracing stroke wraps around a central dot and hooks outwards, helping users pick personal mentions out of a busy inbox.|o24 24 8|+draw M32 16V28C32 37 42 32 42 23A18 18 0 1 0 32 40
Draft saved|A pencil finishes its stroke and a baseline follows, giving autosave feedback without taking focus from the editor.|M8 8H22M8 16H17|~left M13 28L35 6L42 13L20 35L11 37Z|+draw:3 M7 42H40
Translate chat|Two opposing speech tails frame an exchange arrow so readers know a translated message can switch back.|M6 7H30V20H14L9 24V20H6ZM42 41H18V28H34L39 24V28H42Z|+draw M34 11H40V17M37 14L40 17L43 14M14 37H8V31M5 34L8 31L11 34
Read receipt|Two offset checks land in sequence to separate delivery from reading in a compact conversation list.|draw M5 25L14 34L31 14|+draw:3 M19 30L23 34L43 11
Broadcast live|Signal arcs travel outwards from a fixed transmitter, making a live room easy to find among recordings.|M24 26V41M17 41H31|*pop o24 20 4|+pop:2 M16 12Q8 20 16 28M32 12Q40 20 32 28|+pop:4 M11 7Q-1 20 11 33M37 7Q49 20 37 33
Unsubscribe|A minus slides across the envelope edge, explaining that future mail stops while existing messages stay in place.|M21 37H6V11H42V23M7 12L24 25L41 12|~pop o34 34 9|+draw:2 M30 34H38
#Checkout
Add to basket|A plus drops through the basket handles to acknowledge an item addition without opening the cart.|M5 21H43L37 40H11ZM15 27L17 34M33 27L31 34M24 27V34|+down M24 5V17M18 11H30
Compare prices|Two tag silhouettes rock on opposite sides of a balance, signalling a side-by-side price decision.|M24 9V41M15 41H33|+tilt M6 15L42 11|~down M6 23L12 17L18 23V33H6Z|~up M30 20L36 14L42 20V30H30Z
Apply voucher|A ticket notch frames a percentage slash that draws between two dots, confirming a discount on the current order.|M6 11H42V19A5 5 0 0 0 42 29V37H6V29A5 5 0 0 0 6 19Z|+draw M30 17L18 31|*pop o18 19 1.4|*pop:3 o30 29 1.4
Gift wrap|Two ribbon loops unfurl over a parcel, making the optional wrapping service visible before checkout.|b7 20 34 21 2|b5 13 38 7 2|+draw M24 41V13C6 13 17 -4 24 13C31 -4 42 13 24 13
Size guide|End caps stretch apart over a marked ruler to invite shoppers to check measurements before choosing a fit.|b6 26 36 13 2|M13 26V32M20 26V30M27 26V32M34 26V30|+wide M8 15H40M13 10L8 15L13 20M35 10L40 15L35 20
Restock bell|A swinging bell sits over a shelf line, linking stock alerts to an empty product slot.|M5 34V41H43V34|~tilt M12 29Q16 25 16 16A8 8 0 0 1 32 16Q32 25 36 29ZM24 5V8|+pop:3 M21 33Q24 37 27 33
Split order|A parcel seam forks towards two exits, preparing customers for separate shipments from one order.|M11 18V11L24 6L37 11V18L24 24ZM12 11L24 16L36 11M24 16V24|+draw M24 24V31H10V41M5 36L10 41L15 36M24 31H38V41M33 36L38 41L43 36
Saved cart|A bookmark lowers into the trolley so returning shoppers recognise a basket they can resume later.|M5 9H10L15 31H37L42 16H36|o18 39 2|o34 39 2|~down M20 6H31V24L25 20L20 24Z
Scan barcode|A sweep crosses bars of different weights, teaching customers where to position a product code at self-checkout.|M6 15V8H14M34 8H42V15M6 33V40H14M34 40H42V33M12 16V32M18 16V32M21 16V32M28 16V32M35 16V32|+scan M7 24H41
Order confirmed|A tick finishes across the shopping bag, closing the purchase flow with a familiar object from the previous screen.|M9 15H39L42 41H6ZM17 19V12A7 7 0 0 1 31 12V19|+draw M16 28L22 34L33 22
#Money
Card tap|Contactless waves ripple away from a tilted payment card, showing where to hold it at a terminal.|M5 19L27 13L33 34L11 40ZM8 26L29 20|+pop M32 11Q37 14 36 21|+pop:2 M36 6Q45 12 42 23
Transfer funds|A small coin follows opposing rails so a banking shortcut reads as a transfer between accounts.|M7 13H39L33 7M41 35H9L15 41|~right o24 24 7|+right M24 22V26
Recurring bill|A circular arrow wraps around an itemised slip, separating repeat billing from a single invoice in a payment menu.|M16 15H32V34L28 31L24 34L20 31L16 34ZM21 21H27M21 26H25|+draw M10 36A18 18 0 1 1 39 34M32 34H39V41
Refund issued|An arrow traces the route back over a payment card to distinguish a refund from a fresh debit.|b6 19 36 22 4|M7 26H41M13 34H19|+draw M36 14Q34 5 12 9M18 5L12 9L18 14
Budget limit|Rising columns stop beneath a dotted ceiling, giving planners a compact cue to review their spending cap.|M6 40H42|+grow M11 34V28M20 34V21M29 34V15M38 34V19|draw M6 8H11M16 8H21M26 8H31M36 8H42
Savings jar|A coin settles into a glass jar above accumulated savings, making a small contribution feel tangible.|M14 14H34M17 14V18L11 24V41H37V24L31 18V14M12 35H36|~down o24 26 5|+down M24 5V10
Balance hidden|A folding wallet closes over three masked digits so a privacy toggle has a money-specific silhouette.|M39 17V12H10Q5 12 5 17V36Q5 40 10 40H39V34M11 12L31 6L33 12|~left b26 20 17 12 4|+pop M11 26H12M17 26H18M33 26H34
Invoice due|A warning stroke lands beside an unpaid receipt, making a due-date exception stand out from completed transactions.|M26 38L21 42L16 38L10 42V6H36V18M17 14H29M17 21H23|+down M35 24V34|*pop:3 o35 40 1
Compound growth|A branching sprout opens above stacked coins, giving a long-term savings calculator a gentler entry point than a trading graph.|M10 28Q24 22 38 28V38Q24 44 10 38ZM10 28Q24 34 38 28M10 33Q24 39 38 33|+grow M24 25V15|~pop:2 M24 18Q11 19 10 7Q23 6 24 18Q25 5 38 6Q37 18 24 18
Currency swap|Two different coin sizes trade emphasis along bent arrows, hinting that reversing a conversion changes the amount.|pulse o15 15 9|~pulse:3 o34 34 7|+draw M29 9H38V19L33 14M19 39H10V29L15 34
#Delivery
Dispatch|Speed lines trail a moving van while the wheels stay on one baseline, marking the moment a parcel leaves the warehouse.|right M10 24V12H30V32H19M30 18H37L43 26V32H39M30 32H31|right o15 33 4|right o35 33 4|+draw M5 18H15M5 24H19
Sort parcels|Two boxes move towards opposing conveyor ends, giving a sorting hub its own step on a tracking timeline.|left b8 13 13 13 2|~right b27 9 13 17 2|b5 31 38 8 4|+draw M12 35H13M23 35H24M34 35H35
Live tracking|A dashed route arrives at a floating pin, helping a recipient locate the map view from a text status feed.|o10 36 4|draw M16 36H19M25 36H30Q38 36 38 30|~up M29 29Q19 19 19 15A10 10 0 1 1 39 15Q39 19 29 29Z|+up o29 15 3
Locker pickup|A single door tips out from a bank of compartments, directing attention to the collection locker rather than home delivery.|b6 7 34 34 2|M6 24H40M23 7V41M16 15V17M16 31V33M33 31V33|~tilt M23 7L39 5V21L23 24Z|+tilt M34 12V14
Return label|A hooked arrow draws inside a luggage tag, giving customers a visual target for printing a returns label.|M6 7H24L42 25L25 42L6 23Z|o14 15 2|+draw M21 31H28Q35 24 27 21H19M23 17L19 21L23 25
Fragile goods|A fine crack travels down the bowl of a stemmed glass to flag delicate items during packing.|M12 6H36V18A12 12 0 0 1 12 18ZM24 30V41M15 41H33|+draw M26 6L21 14H27L23 22
Cold chain|A small snow crystal unfolds beside a thermometer so refrigerated consignments stand apart from general temperature readings.|M12 26V10A4 4 0 1 1 20 10V26A9 9 0 1 1 12 26Z|+grow M16 33V17|+pop:2 M34 9V27M26 13L42 23M26 23L42 13
Warehouse intake|A downward arrow slides under a gabled roof to signal that incoming inventory has reached storage.|M5 19L24 6L43 19M9 17V41H39V17M10 35H38|+down M24 15V30M18 24L24 30L30 24
Delivery window|A sun travels between two time marks above a parcel, suggesting a range of arrival times without promising an exact minute.|M6 8V19M42 8V19M6 14H13M35 14H42|~right o24 14 6|M10 25H38V41H10ZM21 25V32H27V25
Handover|A parcel settles into an open palm, separating signed receipt from a package simply left at the door.|M5 30L13 26H23Q29 26 29 31H18M29 31L39 26Q45 26 42 32L25 41L8 37|~down b16 6 18 15 2|+down M25 6V12
#Calendar
Book a day|A date tile springs forward from a calendar grid, showing which control opens the booking picker.|b6 10 36 31 5|M6 19H42M15 6V14M33 6V14M14 26H16M14 33H16M23 26H25|~pop b28 26 9 9 2
Reschedule|A bent arrow reaches from an old date to the next column, communicating a move without suggesting a cancellation.|M6 31V10H42V36H29M6 18H42M15 6V13M33 6V13|+draw M9 40V32Q9 26 16 26H32M26 21L32 26L26 31
Time zones|An orbit crosses a small clock face on a globe, inviting remote teams to check local meeting times.|M21 41A18 18 0 1 1 42 22M6 23H24M24 6Q9 23 21 40M24 6Q30 12 30 17|~pop o33 33 10|+tilt M33 27V33L38 35
Focus block|Outer corners tighten around a single time slot so people can tell when a block protects uninterrupted work.|M6 16V7H15M33 7H42V16M6 32V41H15M33 41H42V32|~pulse b13 14 22 20 4|+draw M19 24H29
Meeting overlap|A second interval slides across the first and a slash marks their overlap, exposing a scheduling conflict at a glance.|b6 10 23 19 4|~left b19 19 23 19 4|+draw:3 M21 27L26 21
Waitlist|A new dot joins the end of a vertical queue, acknowledging a place in line without implying a confirmed seat.|o11 10 4|o11 24 4|M21 10H41M21 24H34|~up o11 38 4|+draw:2 M21 38H28
Snooze alarm|A short Z drifts above a clock with resting hands, signalling a delay that keeps the underlying alarm intact.|o21 27 15|M21 18V27H29M10 8L5 13M13 40L11 43M29 40L31 43|+up M31 6H41L31 16H41
Open hours|A hinged shop sign swings under its hook, giving a business listing a recognisable route to opening times.|M11 19L24 6L37 19|tilt b5 19 38 21 4|+tilt M24 24V30L29 33
Repeat weekly|A loop closes around seven short marks, making the recurrence unit visible before a calendar rule is opened.|+draw M8 18Q10 10 18 10H38L33 5M40 30Q38 38 30 38H10L15 43|M6 23V25M12 23V25M18 23V25M24 23V25M30 23V25M36 23V25M42 23V25
End early|A stop block expands inside an incomplete clock ring, giving hosts a clear control for finishing before the scheduled end.|draw M24 6A18 18 0 1 0 42 24M31 7L33 8M39 14L40 16|~pop b17 17 14 14 3
#Wayfinding
Recenter map|A target snaps into fixed compass marks to bring a wandering map back to the user’s location.|M24 5V12M24 36V43M5 24H12M36 24H43|o24 24 15|*left o24 24 5
Alternate route|A curving path detours around a blocked centre while the endpoint stays visible, inviting drivers to compare options.|o9 39 3|o39 9 3|+draw M9 34V16Q9 9 16 9H33M14 39H32Q39 39 39 32V15|pulse M20 20L28 28M20 28L28 20
Trail grade|A slope traces towards a summit flag above a flat datum, helping hikers find elevation details before departure.|M6 39H42M11 32V36M20 26V36M29 19V36|+draw M6 34L32 13V6L43 10L32 14
Transit change|A second line peels away from a shared station, marking the exact concept of changing services on a journey planner.|M6 24H18M30 24H42|o24 24 6|+draw M9 7L20 19M28 29L39 41M32 41H39V34
Find parking|A letter P settles between two bay lines, giving a car park finder a readable symbol even in a small map toolbar.|M6 12V41H42V12|+down M18 33V7H26A8 8 0 0 1 26 23H18
Compass bearing|A two-tone needle swings towards north-east, showing that a map can follow heading as well as position.|o24 24 19|tilt M16 35L20 20L32 13L28 28Z|~tilt M20 20L32 13L28 28Z
Floor switch|The top floor lifts away from a stack of plans, showing visitors how to navigate a multi-storey venue.|M6 25L24 34L42 25M6 33L24 42L42 33|~up M6 16L24 7L42 16L24 25Z
Street view|A small figure lands on a perspective street between converging kerbs, previewing a change from overhead to ground level.|M5 41L14 24H17M43 41L34 24H31M24 38V42|~down o24 10 4|+down M17 19H31M24 17V26L19 33M24 26L29 33
Measure distance|A dashed span stretches between two pinned endpoints, signalling a straight-line measurement rather than turn-by-turn directions.|o9 24 4|o39 24 4|+draw M13 24H17M22 24H26M31 24H35|wide M9 16V11H39V16M24 11V16
Accessible entrance|A directional arrow enters an open door beside a wheel, guiding visitors to step-free access details.|M24 17V6H41V41H31|o14 33 8|+right M21 23H35M30 18L35 23L30 28|*pop o13 13 2|M13 20V28H22L26 37
#Audio and video
Skip intro|A play wedge jumps towards a dotted end marker, showing viewers that the shortcut skips just the opening segment.|~right M9 10L30 24L9 38Z|M35 9V14M35 21V27M35 34V39
Crossfade|Two opposing volume curves meet at a highlighted crossing, helping a DJ find the transition length control.|M6 9C23 9 24 39 42 39|+draw M6 39C23 39 24 9 42 9|*pop:3 o24 24 2
Loop selection|Brackets hold a replay arrow inside the chosen range so musicians can practise a phrase without restarting a track.|M11 7H6V41H11M37 7H42V41H37|+draw M16 19Q16 15 20 15H32L28 11M32 29Q32 33 28 33H16L20 37|*pop o24 24 2
Live captions|A short line follows a longer one inside a screen, mimicking how speech becomes subtitles while leaving the picture clear.|b5 9 38 30 5|+draw M12 25H22M27 25H36|+draw:3 M12 32H30
Playback speed|A needle accelerates past a play triangle to make variable speed easy to locate among transport controls.|M7 34A19 19 0 1 1 41 34M10 18L14 20M24 10V14M38 18L34 20|+tilt M24 27L34 14|~pop M19 25L30 32L19 39Z
Mini player|A small screen settles into the corner of a larger one, previewing picture-in-picture without an extra instruction.|M18 35H6V9H42V19|+draw M12 15L21 24M14 24H21V17|~down b24 24 19 15 3
Stereo width|Paired speaker cones drift apart around a central guide, translating an abstract mixing parameter into visible distance.|M24 9V14M24 21V27M24 34V39|~left M6 19H11L17 13V35L11 29H6Z|~right M42 19H37L31 13V35L37 29H42Z
Record take|A capture dot swells between film perforations so creators can distinguish starting a recording from playing one.|b6 8 36 32 3|M12 8V40M36 8V40M6 18H12M6 30H12M36 18H42M36 30H42|*pulse o24 24 6
Add chapter|A new marker plants itself on the playhead rail, showing editors where a chapter will be inserted.|M6 34H42M6 29V39M42 29V39M14 31V37M34 31V37|~down M17 7H31V19L24 26L17 19Z|+draw:2 M24 26V40
Noise filter|A row of irregular peaks resolves to a clean line past a divider, making audio cleanup visible before playback.|M6 24H9L12 13L15 35L18 18L21 24|M25 8V40|+draw M29 24Q32 16 36 24T43 24
#Design tools
Bezier handles|Control arms extend from a curve node, giving a vector editor a miniature demonstration of tangent editing.|M6 38C17 38 13 10 24 14S30 35 42 35|+wide M10 9L38 19|~pop o24 14 3|*pop o10 9 1.5|*pop o38 19 1.5
Align centres|Unequal bars slide towards a shared spine so designers can predict which axis alignment will affect.|M24 5V43|~left b7 11 34 9 2|~right b14 28 20 9 2
Eyedropper sample|A droplet falls away from the pipette into a swatch, linking the sampled point to the resulting palette colour.|M10 30L27 13L35 21L18 38L9 39ZM24 10L38 24M29 14L36 7Q43 5 41 12L34 19|~down M35 30Q26 41 35 42Q44 41 35 30Z
Union shapes|A single stroke travels around two intersecting circles, showing that a boolean union removes their interior seam.|~draw M24 14A13 13 0 1 0 24 34A13 13 0 1 0 24 14Z
Cutout mask|An inner aperture contracts within fixed crop corners, demonstrating that a mask changes visibility without resizing the source.|M6 17V6H17M31 6H42V17M6 31V42H17M31 42H42V31|~pulse o24 24 12|+draw M16 32L32 16
Gradient stops|A middle stop travels along a band between fixed endpoints to hint that a gradient’s midpoint is draggable.|b6 10 36 16 3|M7 33V39M41 33V39|+right M24 12V25|~right M18 39V34L24 29L30 34V39Z
Mirror object|A reflected triangle opens across a dotted axis, letting illustrators check the direction of a flip before applying it.|M24 5V11M24 18V30M24 37V43M6 36L17 12V36Z|~wide M42 36L31 12V36Z
Distribute gaps|Equal spaces open between three columns, explaining the difference between distributing objects and aligning their edges.|M5 9V39M43 9V39|~left b10 16 6 16 1|~right b32 16 6 16 1|b21 10 6 28 1
Corner radius|A quarter curve draws between square construction marks, showing exactly which part of a rectangle the radius slider changes.|M7 16V7H16M32 7H41V16M7 32V41H16M32 41H41V32|+draw M14 35V28Q14 14 28 14H35|*pop o15 15 1.5
Path simplify|Two end nodes hold a smooth arc as a centre diamond pulses, inviting illustrators to reduce points while preserving the silhouette.|draw M8 34Q24 -6 40 34|b5 31 6 6 1|b37 31 6 6 1|~pulse M24 9L29 14L24 19L19 14Z
#Photography
Lens iris|Six blades rotate around a clear opening, giving photographers a visual route to aperture settings.|o24 24 19|+turn M10 17H28L37 32M38 31H20L11 16M20 17L11 32M28 31L37 16
Exposure adjust|A divided sun rocks between bright and dark halves, signalling a relative exposure change without relying on tiny numbers.|o24 24 12|~tilt M24 12A12 12 0 0 1 24 36Z|M24 5V7M24 41V43M5 24H7M41 24H43M11 11L12 12M36 36L37 37M11 37L12 36M36 12L37 11
Panorama sweep|A moving horizon slides through a bowed frame, showing which way to sweep the camera for a wide capture.|M5 10Q24 17 43 10V38Q24 31 5 38Z|+right M10 29L17 21L24 28L30 23L37 29|*right o32 19 1
Burst frames|Offset frames fan out behind a mountain silhouette, making a burst easy to recognise in a single-image gallery.|up M7 28V6H30|left M12 34V12H36|b17 18 25 23 3|+draw M18 36L26 27L32 33L36 29L42 36
Straighten|A diagonal horizon rocks against fixed ticks, turning a rotation tool into a preview of levelling a photo.|M6 16V9H13M35 9H42V16M6 32V39H13M35 39H42V32M6 24H10M38 24H42|+tilt M13 24H35|*tilt o24 24 2
Macro focus|Petals open around a centre point between close crop marks, suggesting the short focus distance needed for fine detail.|M6 14V6H14M34 6H42V14M42 34V42H34M14 42H6V34|~pop M24 18C11 3 3 22 18 24C3 37 22 45 24 30C37 45 45 26 30 24C45 11 26 3 24 18Z|*pop:3 o24 24 2
Self timer|A small clock seats against a camera body, distinguishing delayed shutter release from time-lapse video.|M20 37H6V14H14L18 8H30L34 14H42V21M22 31A8 8 0 1 1 31 21|~down o34 33 9|+down M34 28V33L37 35
White balance|A droplet settles between a snow mark and a sun, giving colour correction a clear warm-to-cool scale.|M6 12H18M12 6V18M8 8L16 16M8 16L16 8|o36 12 6|~down M24 17Q7 40 24 42Q41 40 24 17Z|+draw M19 34L22 37
Remove blemish|A sparkle expands from a broken spot outline, locating the retouch tool without suggesting an all-over beauty filter.|M19 9A16 16 0 1 0 39 29M9 20L12 21M20 34L21 31|~pop M32 5Q33 15 43 16Q33 17 32 27Q31 17 21 16Q31 15 32 5Z|*pulse o19 24 2
Contact sheet|One exposure lifts from a grid of smaller frames, inviting photographers to pick a keeper during review.|b6 7 15 14 2|b6 27 15 14 2|b27 27 15 14 2|~up b27 7 15 14 2|+draw M30 17L34 13L39 17
#Developer tools
Branch off|A line grows sideways from a stable trunk and ends in a new node, showing that a feature branch preserves its source.|M13 13V35|o13 9 4|o13 39 4|+draw M13 30C13 19 35 28 35 15|~pop:3 o35 11 4
Resolve conflict|Two change paths arrive at a central check, giving a reviewer a visual cue that both sides were considered.|M8 6V13L16 21M40 6V13L32 21M24 32V42|+draw M16 24L22 30L33 17|*pop:3 o24 41 1.5
Terminal prompt|A cursor blinks just after a command chevron, directing attention to the next input position in a developer launcher.|b5 8 38 32 4|M6 16H42M11 12H12M16 12H17|+draw M12 22L19 28L12 34|+blink M24 34H33
API response|An arrow returns between paired braces, helping developers separate a response viewer from a request builder.|M16 7Q10 7 10 14V19L5 24L10 29V34Q10 41 16 41M32 7Q38 7 38 14V19L43 24L38 29V34Q38 41 32 41|+left M32 24H16M22 18L16 24L22 30
Deploy build|A boxed artefact lifts off a staging line, marking the transition from a finished build to a deployment.|M6 39H42M12 34V29M36 34V29|~up M11 13L24 6L37 13V24L24 31L11 24Z|+up M11 13L24 20L37 13M24 20V31
Breakpoint|A solid dot snaps into the code gutter beside one line, explaining where execution will pause in the debugger.|M17 6V42M23 11H39M23 20H33M27 29H42M23 38H31|*pop o9 20 4|+draw:2 M23 20H33
Dependency graph|A root fans out to two packages, making it easier to spot the view that reveals downstream dependencies.|b17 5 14 11 2|+draw M24 16V23H12V31M24 23H36V31|~pop:2 b6 31 12 11 2|~pop:4 b30 31 12 11 2
Database migration|A row exits a stack of data cylinders on a level arrow, signalling a move that retains record structure.|M6 12C6 4 34 4 34 12S6 20 6 12V36Q16 44 30 38M34 12V20M6 24Q11 29 18 28|+right M22 29H42M36 23L42 29L36 35
Test suite|Checks write down an ordered list one after another, distinguishing a sequence of passed tests from a single success.|M23 10H42M23 24H36M23 38H40|+draw M6 10L10 14L17 6|+draw:2 M6 24L10 28L17 20|+draw:4 M6 38L10 42L17 34
Feature flag|A pennant rocks above a switch track, connecting staged releases with the familiar action of enabling a feature.|M10 6V31|~tilt M10 7H37L31 14L37 21H10Z|b6 31 36 11 6|*right o35 36.5 2
#Analytics
Filter range|Two handles move inwards around a highlighted interval, showing analysts that both ends of the range are adjustable.|M5 24H43M9 11V15M19 11V15M29 11V15M39 11V15|+wide M15 24H33|~right b11 18 7 16 3|~left b30 18 7 16 3
Forecast band|A narrow line opens into a cone around a dotted trend, keeping uncertainty visible on a forecast shortcut.|M6 8V40H42M6 32L14 22L21 26L26 19|~wide M26 19L42 6V29Z|+draw M26 19L30 18M35 17L39 16
Outlier review|A ring pulses around a solitary point outside a tight cluster, directing investigators towards exceptions rather than averages.|M9 29H10M16 23H17M14 35H15M22 29H23M26 37H27M8 19H9|+pulse o35 13 8|*pop o35 13 1.5
Cohort retention|Successive rows shorten within a triangular grid, suggesting how groups thin over time without implying actual percentages.|M6 8V40H42|+draw M13 13H17M24 13H28M35 13H39|+draw:2 M13 23H17M24 23H28|+draw:4 M13 33H17
Drill down|An arrow descends from an isolated pie slice into a detail row, showing that a summary can be explored further.|M19 6A16 16 0 1 0 35 22H19Z|~up M25 6V16H35Q33 8 25 6Z|+down M36 29V42M30 36L36 42L42 36
Rolling average|A smooth curve draws across a jagged series to preview noise reduction while keeping the original data visible.|M6 33L12 14L19 36L26 11L33 29L42 8|+draw M5 28C19 27 30 22 43 16
Pivot table|A curved arrow travels from the first row to the first column, explaining how a pivot changes the reading direction.|b6 6 36 36 3|M18 6V42M6 18H42M30 6V18M6 30H18|+draw M35 25Q35 35 24 35M28 31L24 35L28 39
Threshold alert|A rising line crosses a dashed rule before its endpoint flashes, distinguishing a triggered alert from routine growth.|M6 21H11M17 21H22M28 21H33M39 21H43|+draw M6 38L16 29L23 34L37 10|*pulse:4 o37 10 3
Compare periods|Pairs of bars rise to different heights on the same baseline, inviting users to compare previous and current intervals.|M5 41H43M9 35V21H15V35M29 35V15H35V35|+grow M20 35V9M40 35V23
Export dataset|An arrow leaves a table through its open corner, signalling that the raw rows are available beyond the chart.|M21 37H6V7H39V20M6 17H39M16 17V37M6 27H21|+draw M25 25L41 41M30 41H41V30
#Teamwork
Invite member|A plus opens in the empty space beside a profile, making an invitation action distinct from editing a person.|o18 15 8|M5 40Q5 28 18 28Q31 28 31 40|+pop M36 16V30M29 23H43
Assign owner|A crown settles above one portrait, showing exactly which role carries responsibility for a project.|o24 26 7|M11 42Q24 29 37 42|~down M14 7L20 11L24 5L28 11L34 7L32 15H16Z
Pair editing|Two pointers approach a shared point from opposite corners, identifying sessions where collaborators can edit together.|right M6 7L25 14L16 17L13 26Z|~left M42 41L23 34L32 31L35 22Z|+pop:3 M28 8L31 5M18 41L21 38
Raise hand|A palm rocks gently above the wrist to catch the host’s eye without demanding an audio interruption.|tilt M14 26V13Q17 8 20 13V22V8Q23 3 26 8V22V10Q29 5 32 10V23V16Q35 11 38 16V31Q36 43 24 42Q15 42 7 26Q6 21 14 26Z|+draw M6 15L9 18M9 7L12 10
Round robin|A ring of handoff marks travels between three stations, exposing the rotation behind automatic assignment.|o24 9 4|o10 34 4|o38 34 4|+draw M15 10Q5 15 8 25L11 20M18 40Q24 43 30 40L25 37M40 25Q42 15 33 10L34 16
Decision vote|A ballot dips into a slot and a check appears, acknowledging a submitted vote without exposing the voter’s choice.|M6 24H42V41H6ZM14 30H34|~down M13 14L27 5L36 17L24 24H20Z|+draw:3 M20 14L24 17L28 10
Review request|A small lens moves over the last line of a brief, signalling that work awaits inspection before approval.|M20 41H8V7H36V18M15 14H29M15 21H23M15 28H18|+left o30 29 8|+left M36 35L43 42
Shared board|A new note slides under a column heading, showing teammates where a task lands on a kanban board.|b5 7 38 34 4|M18 7V41M30 7V41M9 13H14M22 13H26M34 13H39M9 21H14M34 32H39|~right b21 19 6 10 1
Follow presenter|A small eye opens beneath a projected frame, indicating that the viewer’s canvas follows the speaker.|M7 26V8H41V26M5 8H43M24 8V5|+pop M10 32Q24 16 38 32Q24 48 10 32Z|*right o24 32 3
Team availability|Status dots arrive beside two compact portraits at different moments, making presence the focus of a roster link.|o13 11 5|o13 31 5|M5 22Q13 12 21 22M5 42Q13 32 21 42|*pop o34 14 4|+pop:3 M29 34H39
#Learning
Resume lesson|A play symbol rises from the centre fold of an open book, guiding learners back to unfinished material.|M24 17Q15 11 5 14V38Q15 35 24 41Q33 35 43 38V14Q33 11 24 17V41|~up M20 5L31 12L20 19Z
Flip flashcard|Opposing turns wrap around a tilted card, suggesting a reveal on the reverse without leaking the answer.|tilt M12 14L31 10L36 34L17 38Z|+draw M7 22Q5 9 17 6L13 12M41 26Q43 39 31 42L35 36
Spaced practice|Intervals widen along a dotted timeline, translating a spaced repetition schedule into a pattern learners can recognise.|M6 33H42M7 30V36M13 30V36M24 30V36M41 30V36|+pop M7 24V16M13 24V16|+pop:2 M24 24V12|+pop:4 M41 24V8
Certificate earned|A ribbon unfolds below a seal at the edge of a signed document, giving course completion a printable destination.|M21 36H6V8H40V20M13 16H32M13 23H21|+down M27 33L25 42L32 38L39 42L37 33|~pop o32 28 8
Hint available|Short rays appear around a bulb with a question-shaped filament, offering help without revealing the full solution.|M18 34C18 27 10 27 10 19A14 14 0 1 1 38 19C38 27 30 27 30 34ZM20 40H28|+draw M20 16A4 4 0 1 1 26 20L24 22|*pop:3 o24 27 1|+pop:2 M5 9L7 11M41 11L43 9
Vocabulary audio|Sound arcs emerge from a letterform, giving language learners a direct cue to hear a pronunciation.|M5 37L16 9L27 37M10 26H22|+pop M30 18Q36 24 30 30|+pop:2 M35 12Q47 24 35 36
Lab exercise|Bubbles rise above a filled flask to distinguish a hands-on experiment from reading material.|M17 6H31M20 6V19L7 39Q7 42 11 42H37Q41 42 41 39L28 19V6|+draw M15 27Q22 24 26 28T35 29|~up o22 34 2|*up:3 o26 22 1
Learning path|An illuminated connection traces a zigzag between open milestones, showing that progress can take several stages.|o10 38 4|o37 24 4|o10 10 4|+draw M14 38H28Q39 38 37 28M33 24H18Q8 24 10 14|*pop:4 o10 10 1
Bookmark passage|A ribbon falls between two columns of lines, indicating a saved reading position within a chapter.|M8 9H20M8 17H20M8 25H20M8 33H39M8 41H31|~down M26 6H39V27L32 22L26 27Z
Peer feedback|Two pencil strokes meet inside a message frame, separating collaborative critique from an automated grade.|M6 8H42V34H28L18 42V34H6Z|+draw M12 26L21 17L24 20L15 29H12Z|+draw:3 M26 26L35 17L38 20L29 29H26Z
#Wellbeing
Breathing guide|A soft inner ring expands towards a fixed outer circle, giving a breathing exercise a silent starting cue.|o24 24 19|~breathe o24 24 10|*breathe o24 24 2
Hydration log|A droplet descends to a waterline inside a glass, making a single drink easy to log between activities.|M8 9L13 41H35L40 9M12 28Q18 25 24 28T36 28|~down M24 5Q10 22 24 23Q38 22 24 5Z
Medication reminder|A capsule tips beside a small bell, connecting an alert to a medication schedule instead of general notifications.|tilt M8 24L22 10A8 8 0 1 1 33 21L19 35A8 8 0 1 1 8 24ZM15 17L26 28|~pop M27 38L30 34V31A5 5 0 0 1 40 31V34L43 38ZM34 42H36
Sleep journal|A crescent settles over a lined page, inviting people to record a night’s sleep without implying sensor data.|M8 7H21M8 7V41H39V29M15 28H25M15 35H32|~down M31 5A10 10 0 1 0 42 19Q29 19 31 5Z
Heart rhythm|A single tracing crosses an open heart outline, helping people locate a pulse history without simulating a live monitor.|M6 19C4 5 18 4 24 14C30 4 44 5 42 19M10 28L24 41L38 28|+draw M5 24H16L20 18L25 31L30 21L33 24H43
Step count|Alternating soles take one staggered step, making a walking goal distinguishable from distance or running speed.|~up M9 25Q3 6 14 6Q23 6 18 25ZM10 31H18V36H10Z|up:3 M30 31Q25 12 34 12Q45 12 39 31ZM30 37H38V42H30Z
Stretch break|A figure reaches across an arc, offering desk workers a quick visual prompt to stretch between tasks.|o24 13 4|M24 25V32L15 42M24 32L33 42|+tilt M8 15Q24 30 40 15M24 20V27|+draw M6 11L12 6M36 6L42 11
Mood check|A smile lifts inside a speech circle, framing a daily mood entry as a personal response rather than a score.|M10 35A18 18 0 1 1 18 41L6 43ZM17 18V20M31 18V20|+up M16 27Q24 36 32 27
Rest interval|Two pause bars settle into a stopwatch, distinguishing a planned recovery period from ending a workout.|o24 27 15|M19 5H29M24 5V12M37 16L41 12|+down M20 22V32M28 22V32
Care contact|A small heart opens over a handset, giving patients a recognisable way to reach a support contact.|M8 8L16 7L20 18L15 22Q19 30 27 33L31 28L42 32L41 40Q39 44 31 41Q9 35 6 14Z|~pulse M34 10C28 3 20 11 34 22C48 11 40 3 34 10Z
#Climate
Solar yield|A rising sun lights a tilted grid, helping homeowners find generation figures separately from power consumption.|M6 41L11 24H37L42 41ZM9 32H39M20 24L18 41M28 24L30 41|+up M15 19A9 9 0 0 1 33 19M24 5V6M10 10L12 12M38 10L36 12
Wind power|Three tapered blades turn around a fixed hub to distinguish wind output from a general weather forecast.|M22 23L20 42H28L26 23|~rotor M24 22L20 13L24 5L24 22L34 23L39 30L24 22L18 30L9 30Z|o24 22 2
Rain capture|Drops arrive at staggered heights above an open tank, identifying collected rainwater separately from mains supply.|M8 24V41H40V24M9 32Q16 28 24 32T39 32|+down M13 12V18M33 7V15|~down:2 M23 7Q12 23 23 23Q34 23 23 7Z
Air quality|A breeze threads through suspended particles, making an air monitor easy to distinguish from a fan control.|M6 18H28Q39 18 35 10Q31 4 26 11M6 25H37Q46 25 40 34Q37 37 33 33|*right o13 10 2|*left o24 38 2|*right o9 33 1
Compost bin|A pair of leaves opens above a slatted bin, pointing households to organic waste instructions with a growth cue.|M7 22H41M10 22L13 41H35L38 22M19 29V35M29 29V35|~pop M24 21Q10 21 9 9Q21 9 24 21Q24 6 39 6Q39 19 24 21Z
Refill station|A tap releases one drop into an open bottle, signalling a place to refill rather than buy another container.|M6 7H26V14H19V12H6M17 26V30L12 35V42H33V35L28 30V26M15 26H30|*down M23 17Q18 23 23 23Q28 23 23 17Z
EV charging|A lightning stroke runs down a plug into its cable, making electric charging points stand out on a travel map.|M16 6V14M32 6V14M10 14H38V21Q38 33 24 35Q10 33 10 21ZM24 35V42|+draw M26 18L21 24H27L23 30
Flood level|A wave rises against a marked gauge, helping residents identify water-height reports among weather alerts.|M20 35V6H31V35M21 12H26M21 19H24M21 26H26|+up M5 32Q10 27 15 32T25 32T35 32T43 32|M6 40Q11 35 16 40T26 40T36 40T42 40
Tree canopy|A crown expands over a rooted trunk, helping volunteers find shade coverage on a community planting map.|M24 22V42M24 32L16 24M24 28L31 21M16 42H32|~pulse M16 33C4 33 3 18 12 16C13 2 35 2 36 16C45 18 44 33 32 33Z
Repair cafe|A spanner turns above a cup, giving local repair events a memorable symbol that combines the activity and venue.|M6 25H32V32Q32 39 25 39H14Q6 39 6 32ZM32 27H37Q46 32 32 35M6 43H35|~tilt M13 20L23 10Q25 4 31 6L27 10L31 14L35 10Q36 17 28 16L23 21
#Smart home
Room lighting|A bulb brightens beneath a roofline, clarifying that the switch controls a room rather than screen brightness.|M5 20L24 5L43 20M10 19V41H38V19|~pulse M21 30A6 6 0 1 1 27 30V32H21Z|+pop M22 36H26
Thermostat dial|A dial marker sweeps across an open arc above a temperature stem, suggesting an adjustable target instead of a passive reading.|M10 37A19 19 0 1 1 38 37M11 14L14 17M24 6V11M37 14L34 17|+tilt M29 20L36 13|~pop M21 29V19A3 3 0 0 1 27 19V29A6 6 0 1 1 21 29Z
Window blinds|A bottom rail lifts beneath fixed slats, letting residents anticipate the direction of a blind control.|M7 41V7H41V41ZM8 14H40M8 21H40|+up M8 28H40M8 34H40M33 21V34
Doorbell camera|A ring spreads beneath a fixed lens, signalling a visitor event separately from continuous camera recording.|b12 5 24 38 9|o24 16 5|+pulse o24 32 6|*pop o24 32 1
Leak detector|A droplet appears under a pipe joint before two small arcs spread, helping residents trace the source of a leak alert.|M5 10H18V20H5M43 10H30V20H43M18 7H30V23H18Z|~down M24 27Q14 40 24 40Q34 40 24 27Z|+pop:3 M15 33L10 30M33 33L38 30
Robot vacuum|A side brush spins outside a round chassis, identifying floor cleaning in a list of scheduled routines.|o22 22 16|M8 16Q22 23 36 16|o22 27 4|+turn M36 29V43M29 36H43M31 31L41 41M41 31L31 41
Network mesh|Connections spread from a central router to three satellites, signalling whole-home coverage instead of a single Wi-Fi link.|o24 9 4|o9 37 4|o39 37 4|+draw M24 13V25L12 34M24 25L36 34|~pop o24 25 5
Away mode|A suitcase moves through an open house outline, telling households which routine to activate before a trip.|M6 22L22 7L39 22M10 20V40H19|~right b23 27 19 14 3|+right M29 27V23H36V27M28 32V36M37 32V36
Sprinkler zone|Three streams fan from a nozzle above a ground line, showing which garden control starts irrigation.|M5 39H43M18 39V30H30V39|+draw M24 29Q24 6 6 18M24 29Q24 6 42 18|+draw:2 M24 22V7|*down:3 o9 25 1|*down:3 o39 25 1
Energy storage|Charge segments fill a battery in order, inviting a household to inspect stored energy independently of generation.|b5 13 34 22 4|M42 20V28|~pop b10 18 5 12 1|~pop:2 b20 18 5 12 1|~pop:4 b30 18 5 12 1
#Access preferences
Text size|A second letter grows beside a fixed reference, letting readers recognise font scaling before opening settings.|M5 37L12 19L19 37M8 31H16|+grow M21 37L32 8L43 37M25 27H39
Line spacing|A vertical double arrow opens beside three lines, showing that the setting changes reading space without enlarging type.|M21 10H42M21 24H36M21 38H42|+stretch M11 9V39M6 14L11 9L16 14M6 34L11 39L16 34
Reading ruler|A translucent bar travels down a page of short lines, previewing the focus aid that keeps a reader’s place.|M10 8H38M10 16H32M10 24H39M10 32H36M10 40H28|~scan b5 19 38 10 3
Keyboard shortcuts|A return key nudges left above a space bar, making keyboard help recognisable without a platform-specific modifier.|b5 10 38 28 4|M11 17H12M18 17H19M25 17H26M11 24H12M18 24H19M15 31H32|+left M36 17V24H26M29 21L26 24L29 27
Reduce motion|Progressively shorter trails end at a still square, demonstrating a quieter interface with a single restrained stroke.|b27 14 15 20 4|+draw M19 17H22M12 24H22M6 31H22
Contrast mode|A filled semicircle pivots within a fixed rim, making a theme switch recognisable even in greyscale.|o24 24 18|*tilt M24 9A15 15 0 0 1 24 39Z
Read aloud|Speech waves leave a short paragraph, connecting a listening option directly to article text.|M6 10H38M6 19H19M6 28H16M6 37H22|+pop M23 24L29 19V37L23 32H20V24Z|+pop:2 M34 23Q39 28 34 33M39 18Q47 28 39 38
Focus outline|A second frame appears around a small control, previewing a stronger keyboard focus indicator before it is enabled.|b12 17 24 14 6|+pop b5 10 38 28 10|M20 24H28
One handed mode|An arrow travels towards the lower corner of a phone, explaining where controls will move for easier thumb reach.|b11 5 26 38 5|M20 10H28M22 38H26|+draw M30 17L18 30M18 21V30H27
Colour cues|A stripe texture draws across one of two swatches, illustrating how patterns can carry meaning alongside colour.|o14 24 9|o34 24 9|+draw M27 26L36 17M31 31L41 21M37 31L41 27
#Publishing
Publish article|An arrow rises from the top margin of a lined page, signalling that a finished draft will leave the editor.|M15 12H7V42H41V12H33M14 27H34M14 34H26|+up M24 21V5M17 12L24 5L31 12
Embed snippet|A small page seats between code brackets, distinguishing portable embed markup from a plain share link.|M13 15L5 24L13 33M35 15L43 24L35 33|~down b17 9 14 30 2|+down M21 15H27M21 21H24
Broken link|Separated chain ends recoil from a spark, helping editors find destinations that need repair before launch.|left M16 22L9 29A7 7 0 0 0 19 39L26 32M14 34L20 28|right M22 16L29 9A7 7 0 0 1 39 19L32 26M28 20L34 14|+pop M14 10L19 15M29 33L34 38M7 17L13 18M35 30L41 31
Reading time|A clock arc completes beside staggered lines, telling readers where to look for an article duration before committing.|M6 9H39M6 17H28M6 25H16M6 33H13|+draw M32 21A11 11 0 1 1 21 32A11 11 0 0 1 32 21|+tilt M32 26V32L37 35
RSS feed|Nested quarter circles rise from a fixed point, connecting new posts to the familiar subscription symbol.|*pop o10 38 3|+draw:2 M8 23Q25 23 25 40|draw:4 M8 7Q41 7 41 40
Alt text|A caption slides under a landscape frame, prompting authors to describe an image before publishing it.|b6 6 36 25 3|M7 27L17 17L26 26L32 20L42 29|o32 13 2|+right M7 39H26M32 39H41
Public preview|A viewing eye appears within a browser window, giving editors a way to check the reader’s perspective before release.|b5 7 38 34 4|M6 15H42M11 11H12M17 11H18|+pop M12 28Q24 14 36 28Q24 42 12 28Z|*right o24 28 2
Revision history|Overlapping sheets fan behind a dated corner dial, signalling that earlier editions can be inspected separately.|left M10 31H6V6H29V10|M21 37H13V13H36V20M18 19H28|~pop o33 33 10|+tilt M33 27V33L29 36
Custom domain|A chain joins the lower edge of a globe, guiding site owners to connect an address they already own.|M18 39A17 17 0 1 1 39 20M6 22H34M23 5Q10 21 21 36M23 5Q29 11 29 17|+draw M27 33L25 35A4 4 0 0 0 31 41L34 38M32 28L35 25A4 4 0 0 1 41 31L39 33M30 36L36 30
Release notes|A small star opens at the top of a change list, pointing returning visitors straight to what is new in this release.|M7 10H20M7 21H19M7 32H41M7 41H31|~pop M33 5L36 12L43 15L36 18L33 25L30 18L23 15L30 12Z
`

const motion = {
  draw: '0%{stroke-dashoffset:100}85%,100%{stroke-dashoffset:0}',
  pop: '0%{opacity:0;transform:scale(.45)}70%{transform:scale(1.1)}',
  blink: '30%,65%{opacity:.08}',
  pulse: '45%{transform:scale(1.18)}',
  breathe: '45%{transform:scale(1.35)}',
  grow: '0%{transform:scaleY(.18)}75%{transform:scaleY(1.04)}',
  stretch: '0%{transform:scaleY(.52)}75%{transform:scaleY(1.06)}',
  wide: '0%{transform:scaleX(.53)}75%{transform:scaleX(1.04)}',
  scan: '25%{transform:translateY(-9px)}75%{transform:translateY(9px)}',
  tilt: '30%{transform:rotate(-14deg)}75%{transform:rotate(6deg)}',
  turn: 'to{transform:rotate(360deg)}',
  rotor: 'to{transform:rotate(360deg)}'
}
for (const [name,x,y] of [['left',1,0],['right',-1,0],['up',0,1],['down',0,-1]]) {
  motion[name] = '0%{transform:translate('+x*2.5+'px,'+y*2.5+'px);opacity:.35}75%{transform:translate('+-x+'px,'+-y+'px)}'
}

function layer(source) {
  const match = /^([+~*]?)(?:([a-z]+)(?::(\d))? )?([Mob].+)$/.exec(source)
  if (!match) throw Error('Invalid drawing '+source)
  const [,paint,effect,delay,shape] = match
  if (effect && !Object.hasOwn(motion,effect)) throw Error('Unknown motion '+effect)
  const [x,y,w,h,r] = shape.slice(1).split(' ')
  const geometry = shape.startsWith('o') ? 'circle cx="'+x+'" cy="'+y+'" r="'+w+'"'
    : shape.startsWith('b') ? 'rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'
    : 'path d="'+shape+'"'
  return {paint,effect,delay:Number(delay||0),geometry}
}

let group
const items = []
for (const line of drawings.trim().split('\n')) {
  if (line.startsWith('#')) { group = line.slice(1); continue }
  const [name,why,...parts] = line.split('|')
  items.push({group,name,why,slug:name.toLowerCase().replaceAll(' ','-'),layers:parts.map(layer)})
}

const defaults = {ink:'#f5f3ff',accent:'#b49aff',weight:2.6,duration:900,trigger:'load'}
function settings(input) {
  const result = {...defaults}
  for (const key of ['ink','accent']) {
    if (/^#[a-f\d]{6}$/i.test(input[key])) result[key] = input[key]
  }
  for (const [key,min,max] of [['weight',1.5,3.5],['duration',400,1800]]) {
    const n = Number(input[key])
    if (n>=min && n<=max) result[key] = n
  }
  if (['hover','load','still'].includes(input.trigger)) result.trigger = input.trigger
  return result
}

// The SVG carries only the keyframes it needs. Durations include any stagger.
// Keep shared keyframe definitions identical, even when multiple exports are inlined.
function svg(item, options={}) {
  const {ink,accent,weight,duration,trigger} = settings(options)
  const effects = new Set()
  const layers = item.layers.map(({paint,effect,delay,geometry})=>{
    let attrs = paint ? ' stroke="'+accent+'"' : ''
    if (paint==='~' || paint==='*') attrs+=' fill="'+accent+'" fill-opacity="'+(paint==='~' ? 0.2 : 1)+'"'
    if (effect && trigger!=='still') {
      effects.add(effect)
      if (effect==='draw') attrs+=' pathLength="100" stroke-dasharray="100 100"'
      const origin = effect==='rotor' ? 'transform-origin:24px 22px' :
        'transform-box:fill-box;transform-origin:center '+(effect==='grow'?'bottom':'center')
      attrs+=' data-lsm="'+effect+'" style="'+origin+';animation-duration:'+Math.round(duration*(1-delay/10))+'ms;animation-delay:'+Math.round(duration*delay/10)+'ms;animation-fill-mode:backwards;animation-timing-function:cubic-bezier(.34,0,.22,1)"'
    }
    return '<'+geometry+attrs+'/>'
  }).join('')
  const root = '.lsm-'+trigger
  const scope = trigger==='hover' ? root+':hover, :is(button,a):is(:hover,:focus-visible) '+root : root
  let css = ''
  for (const effect of effects) {
    const name = 'lsm-icon-'+effect
    css+='@keyframes '+name+'{'+motion[effect]+'}:is('+scope+')>[data-lsm="'+effect+'"]{animation-name:'+name+'}'
  }
  const style = css ? '<style>@media (prefers-reduced-motion:no-preference){'+css+'}</style>' : ''
  return '<svg xmlns="http://www.w3.org/2000/svg" class="lsm-'+trigger+'" role="img" aria-label="'+item.name+'" width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="'+ink+'" stroke-width="'+weight+'" stroke-linecap="round" stroke-linejoin="round"><title>'+item.name+'</title><!-- Lissome motion icons -->'+style+layers+'</svg>'
}
return {items,svg,defaults,settings}
})()
