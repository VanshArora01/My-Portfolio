// All artwork lives in the DOM. Individual joints and facial features can move independently.
document.querySelector('#badge-art').innerHTML = `
<svg viewBox="0 0 680 650" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
      <circle cx="2.5" cy="2.5" r="1.05" fill="#161616"/>
    </pattern>
    <pattern id="hatch" width="5.5" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(31)">
      <path d="M0 0v6" stroke="#121212" stroke-width="2.1"/>
    </pattern>
    <linearGradient id="fade" x1="0" y1="0" x2=".2" y2="1">
      <stop stop-color="white" stop-opacity="0"/><stop offset=".58" stop-color="white" stop-opacity=".12"/><stop offset="1" stop-color="white"/>
    </linearGradient>
    <mask id="print"><circle cx="342" cy="319" r="261" fill="url(#fade)"/></mask>
    <path id="shine" d="M0-38Q4-4 30 0 4 4 0 38-4 4-30 0-4-4 0-38Z"/>
    <path id="tube" d="M421 477c92-56 213-111 202 4-7 70-102 83-115 47-13-39 83-34 63 31-14 45-102 48-157-18"/>
    <g id="boot" stroke-width="6.5">
      <path fill="#fffdf6" d="M-62 20C-66-9-48-64-25-78-4-91 19-77 26-54L37-18 59 3 42 54 2 53C-29 54-61 54-62 20Z"/>
      <path fill="#d0cec7" stroke="none" d="M-39 30 19-15l27 20-8 42-70 2Z"/>
      <path fill="url(#hatch)" stroke="none" d="M-39 30 11-4l23 11-2 37-64 5Z"/>
      <path fill="#171717" d="M-67 16c4-29 24-77 43-82 15-4 25 7 26 26L-2 6c0 9 9 20 7 31C1 63-49 62-64 43q-7-9-3-27Z"/>
      <path d="M-37-44q10 0 22 8m-31 8q11 0 25 7m-33 10q10 0 25 8m-31 10q13 0 24 7m-25 12q10 1 20 6" fill="none" stroke="#eaebe3" stroke-width="4"/>
      <path d="m22-62-13 5m18 10-15 5m19 10-15 6" fill="none" stroke-width="4.5"/>
      <path d="M6 2 33-14 51 0 35 21 10 14Z" fill="#edc17c" stroke-width="5"/>
    </g>
  </defs>
  <circle cx="342" cy="319" r="260" fill="var(--orange)"/>
  <circle cx="342" cy="319" r="260" fill="url(#dots)" opacity=".43" mask="url(#print)"/>
  <g fill="currentColor">
    <use href="#shine" transform="translate(113 156) rotate(7) scale(1.02)"/>
    <use href="#shine" transform="translate(162 101) scale(.41)"/>
    <use href="#shine" transform="translate(588 123) rotate(7) scale(.68)"/>
    <use href="#shine" transform="translate(461 606) rotate(-8) scale(.56)"/>
    <use href="#shine" transform="translate(62 363) rotate(6) scale(.48)"/>
    <use href="#shine" transform="translate(644 375) scale(.48)"/>
    <circle cx="123" cy="209" r="4"/><circle cx="540" cy="85" r="4.3"/><circle cx="137" cy="556" r="5"/>
  </g>
  <g stroke="#141414" stroke-linejoin="round" stroke-linecap="round" fill="#fffdf6" stroke-width="7" class="astronaut">
    <!-- Life support umbilical -->
    <g fill="none">
      <use href="#tube" stroke-width="20"/><use href="#tube" stroke="#fffdf6" stroke-width="9"/>
      <path d="M534 546q-19-4-25-16" stroke-width="20"/><path d="M536 546q-20-2-27-16" stroke-width="9" stroke="#fffdf6"/>
      <path d="m619 494 7 2m-12 7 8 3m-9-69 8-4M510 580l2 11m8-13 3 10" stroke-width="4"/>
    </g>
    <!-- Backpack -->
    <g transform="rotate(17 446 414)">
      <rect x="399" y="297" width="94" height="206" rx="26" fill="#191919"/>
      <rect x="445" y="306" width="55" height="181" rx="18" fill="#d4d2cb"/>
      <rect x="451" y="319" width="36" height="132" rx="12" fill="url(#hatch)" stroke-width="4"/>
      <path d="M464 453h38v19h-38z" fill="#edc17c"/>
    </g>
    <!-- Far leg and boot -->
    <path d="M365 413 259 382q-23-8-41 4l-79 49 33 64 72-24 69 34q58 15 65-44Z"/>
    <path d="M168 477q67-18 82-27l84 37-7 23-85-34-70 23Z" fill="#171717"/>
    <g transform="translate(136 455) rotate(-27) scale(.92)">
      <use href="#boot"/>
      <path d="M48-18q16 24 6 66l23 3q14-41-3-70Z" fill="#edc17c"/>
      <path d="M70-15q17 28 5 62" fill="none" stroke-width="4"/>
    </g>
    <path d="M220 400q24 0 32 32m-19-22-8 22" fill="none" stroke-width="4.5"/>
    <!-- Torso -->
    <path d="M275 304C261 350 257 378 270 432c9 33 26 59 65 83 56 36 108-6 117-61 10-51 16-91-22-140Z"/>
    <path d="M417 354q26 43-21 72l-54 35 51 43q53-13 56-98Z" fill="url(#hatch)" stroke="none"/>
    <path d="M348 453q52 11 103-24l-3 26q-36 28-91 25Z" fill="#171717"/>
    <path d="M408 460q15-3 34-13l-5 18-28 10Z" fill="#d9d7cd" stroke-width="4"/>
    <path d="M247 325q-56 29-71 2l-6-32 37-20 17 21 48-17Z"/>
    <path d="M290 338 377 361 364 414l-91-25Z" fill="#deddd5" stroke-width="5"/>
    <path d="m311 358 41 11-3 9-41-10Z" fill="#161616" stroke-width="3"/>
    <circle cx="339" cy="391" r="4" stroke="none" fill="#edc17c"/>
    <circle cx="325" cy="387" r="4" stroke="none" fill="#141414"/>
    <!-- Near leg -->
    <path d="M429 475c-5 44-52 76-105 72l-69-6q-32-13-22-56l20-31 84 4 30-12"/>
    <path d="M255 518q118 31 169-34-15 64-105 60l-61-6Z" fill="#c8c7bf" stroke="none"/>
    <path d="M255 518q118 31 169-34-15 64-105 60l-61-6Z" fill="url(#dots)" stroke="none"/>
    <path d="M351 472q-15 24 3 47m-25-34q4 15 16 20m-85 24q43-7 58-3" fill="none" stroke-width="4.5"/>
    <g transform="translate(222 541) rotate(-29)">
      <use href="#boot"/>
      <path d="M41-18Q62 1 49 59l27-1q11-54-10-75Z" fill="#edc17c"/>
      <path d="M65-22q23 27 12 77l15 1q12-49-10-81Z"/>
      <path d="M76-13q14 18 9 54" fill="none" stroke-width="3.6"/>
    </g>
    <!-- Raised sleeve -->
    <path d="M413 319c24-18 60 0 68 39l10 8q16-7 36-48l54 26c-8 34-30 81-65 90-42 11-88-21-113-60"/>
    <path d="M423 386q54 41 104 22 23-9 37-32-19 49-53 55-44 10-88-45Z" stroke="none" fill="#c4c5be"/>
    <path d="M423 386q54 41 104 22 23-9 37-32-19 49-53 55-44 10-88-45Z" stroke="none" fill="url(#hatch)"/>
    <path d="m480 357 12 10q-6 10-4 29m-12-20q10 2 13 11m33-33q18 2 25 19" fill="none" stroke-width="5"/>
    <g transform="rotate(37 453 372)">
      <rect x="431" y="353" width="44" height="36" rx="6" fill="#141414" stroke-width="5"/>
      <path d="M439 362h26v5h-26z" fill="#edc17c" stroke="none"/>
      <path d="M440 378h12m6 0h5" stroke="#fffdf6" stroke-width="4"/>
    </g>
    <g class="peace">
      <path d="M537 300c-6-6-23-18-22-39 1-11 8-20 16-21-2-19-8-52 10-55 19-3 20 29 25 50l27-39c14-18 34-2 24 15l-28 43c25 7 25 37 4 58l-16 14Z"/>
      <path d="M576 270q-19 5-29 26m-16-56q6-6 16-2l23 12c10 6 3 22-8 19l-20-5q5 14-8 20" fill="none" stroke-width="5.5"/>
      <path d="M591 254c-9-3-15 6-13 12l4 14c4 12 18 9 18-3"/>
      <path d="M578 266q-3-6-12 5-5 7 3 17l5 7q9 9 19-7" fill="#fffdf6" stroke-width="5"/>
      <path d="M533 285q7 13 23 14 27 7 47-15-2 17-27 37l-39-19Z" fill="url(#dots)" stroke="none"/>
      <path d="M525 288q27 24 68 32l-9 26q-46-8-72-35Z" fill="#edc17c"/>
      <path d="M511 312q30 25 73 34l-6 16q-47-6-75-36Z"/>
      <path d="m534 310 7 5m9 5 7 3" stroke-width="4"/>
    </g>
    <!-- Helmet ring -->
    <path d="M250 280c-12 11-13 25-3 35 29 28 119 38 171 15 25-11 25-32 10-45Z" fill="#171717"/>
    <path d="M255 314q78 35 158 8" fill="none" stroke-width="5" stroke="#f5f4ed"/>
    <g class="helmet">
      <g transform="translate(356 182) rotate(-12)">
        <path d="m110-79 44-45" stroke-width="9"/><circle cx="157" cy="-126" r="12" fill="#edc17c"/>
        <path d="M-146 18C-150-81-79-142 7-142c87 0 149 58 149 148 0 82-55 131-141 135-86 4-157-34-161-123Z" stroke-width="8"/>
        <path d="M34-136q108 20 117 125l-9 64q-25 85-144 83l-57-8 10-10C66 121 144 4 82-94q-17-27-48-42Z" fill="#d2d2c9" stroke="none"/>
        <path d="M65-119q83 40 80 136-6 113-145 117l-34-4q153-18 145-161-3-45-46-88Z" fill="url(#dots)" stroke="none"/>
        <path d="M-109-78q39-49 112-48m14 2q9 0 19 4m21 8q27 11 40 39M35 124q36-4 57-23" stroke-width="3" fill="none"/>
        <path d="M-39-120q55-7 91 12L40-77l-95-6Z" fill="#edc17c" stroke-width="5"/>
        <path d="m-25-107 50 6" fill="none" stroke-width="4.5"/>
        <path d="M-148-22q-23 6-16 55 7 34 29 29l12-8-11-77Z" fill="#edc17c" stroke-width="6"/>
        <path d="M-147-13c10-58 68-83 136-81 76 3 114 45 114 107S50 120-29 115c-78-4-131-34-118-128Z" stroke-width="7"/>
        <path d="M-137-13c9-49 58-73 125-71 65 2 104 39 104 94 0 59-52 99-120 95-72-4-122-33-109-118Z" fill="#151515" stroke-width="5"/>
        <path d="M-127-17q20-57 105-57c38 0 76 13 93 49Q50-42 21-39c-50 5-82 37-156 39Z" fill="#30302f" stroke="none"/>
        <path d="M-116-24q16-29 48-36" fill="none" stroke="#fffdf6" stroke-width="10"/>
        <path d="M-50-63h5" stroke="#fffdf6" stroke-width="7"/>
        <path d="M72 40q-18 41-65 48m-121-36q7 12 19 18" stroke="#acaca7" stroke-width="3.2" fill="none"/>
        <g class="face">
          <g class="blink" stroke="none">
            <ellipse cx="-83" cy="9" rx="11" ry="24"/>
            <ellipse cx="9" cy="9" rx="11" ry="24"/>
          </g>
          <path d="M-59 46q21 24 45 0" fill="none" stroke="#fffdf6" stroke-width="7"/>
        </g>
        <g transform="rotate(1 123 13)">
          <rect x="97" y="-40" width="67" height="113" rx="29" fill="#151515"/>
          <rect x="111" y="-41" width="57" height="112" rx="26" fill="#fffdf6"/>
          <rect x="128" y="-31" width="45" height="89" rx="22" fill="#edc17c" stroke-width="6"/>
          <path d="M150-10v45m9-34v23m-18-24v23" fill="none" stroke-width="4"/>
        </g>
        <path d="M83 83 71 95m23-7-9 10m17-5-6 7" stroke-width="4"/>
      </g>
    </g>
    <!-- Laptop, with a folded bevel and a code mark -->
    <g transform="rotate(9 258 371)">
      <path d="M128 394h258l-17 22c-4 5-9 7-18 7H142q-15 0-17-11Z" fill="#cacac4"/>
      <path d="M159 400 98 277q-5-16 12-16h182q16 0 21 15l47 122Z" fill="#fffdf6" stroke-width="6"/>
      <path d="M146 402 90 281q-5-14 10-14h183q13 0 19 14l48 121Z" fill="#242424" stroke-width="7"/>
      <path d="M97 276h178q15 0 20 12l41 104" stroke="#5e5e5c" fill="none" stroke-width="3"/>
      <path d="M334 394H153l-28-59Z" fill="#161616" stroke="none"/>
      <g transform="translate(218 334) skewX(21)" fill="none" stroke="#fffdf6" stroke-width="8">
        <path d="m-22-13-17 13 17 13M6-21-6 21m28-34L39 0 22 13"/>
      </g>
      <path d="M157 380h20" stroke="#edc17c" stroke-width="6"/>
      <path d="M345 412h11m-26 0h4" stroke-width="4"/>
    </g>
  </g>
  <g stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none" class="rays">
    <path d="m614 167 12-21m8 38 23-12m-18 36 19 2"/>
    <path d="M75 307q-16-20-21-35m10 46q-20-21-26-38" stroke-width="4"/>
  </g>
</svg>`
