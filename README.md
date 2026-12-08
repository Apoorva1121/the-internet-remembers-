# the-internet-remembers-
Description

The Internet Remembers is a colorful interactive web experience about how algorithms collect small pieces of information and use them to make assumptions about who we are. Visitors answer six simple questions. Each answer adds glowing particles, connecting lines, an emoji and a floating word to a living network, and shifts the colour of the whole page. The system then makes a guess about the visitor for each answer. Some guesses are close, others are wrong. Visitors can reject any guess and watch the matching part of the network fade away.

Concept and intended audience

The project asks how accurately technology represents us and how much control we have over the identities it assigns. It is aimed at general web users, especially people who use social media, streaming and shopping platforms and rarely think about how those platforms profile them. The playful, bright design is intentional: profiling often feels friendly and fun while it is happening.

The three primary interactions
Answering questions (click, tap or number keys 1 to 3). Each answer is stored in a JavaScript array and creates a burst of particles, a firework, a floating emoji and word, and a new page colour. The network visibly grows from the visitor's own choices.
Rejecting assumptions (click, tap, Enter or Space). After the last question the system shows one guess per answer. Pressing a guess removes it. The particles, lines, emoji and word linked to that answer fade out with a firework and a "Nope!". This is the central idea of the project: people can challenge the identities that algorithms assign them.
Playing with the network (mouse, touch, or buttons). Moving a cursor or dragging a finger pulls nearby particles toward it and leaves a rainbow trail. Clicking or tapping empty space sets off fireworks. The "Scatter the network" button shakes everything apart, and the "Party mode" toggle turns every colour into a slow rainbow. The two buttons give keyboard and touch users the same fun without needing a mouse.

A final reflection reports how many assumptions the visitor rejected and how many they left standing.

Technologies and tools
HTML5 for structure and semantics
CSS3 for the color system, glow effects, animation, layout and responsive behavior (including a registered custom property that smoothly changes the page's mood colour)
JavaScript (no libraries) for state, rules, events and DOM updates
Canvas API for the particles, connecting lines, fireworks, emoji and floating words
Math.random for particle positions, speeds, colours and fireworks
GitHub and GitHub Pages for hosting
No frameworks, external scripts, fonts or images. Emoji come from the visitor's device.
Responsive design approach
On desktop, the content card sits on the left and the network on the right.
Below 700px wide, the card becomes a bottom sheet (maximum 58% of the screen height) and the network moves to the top, so the visualization stays visible while answering.
Buttons are at least 44px tall for touch.
Particle link distance and text sizes are smaller on narrow screens.
Hover-based behavior has a touch alternative (dragging a finger, tapping for fireworks) and button alternatives (Scatter, Party mode).

Accessibility considerations
Everything is usable by keyboard. Answers are real buttons, number keys 1 to 3 are a shortcut, and rejecting guesses works with Enter or Space.
Keyboard focus is shown with a bright yellow outline, and focus moves to the new heading or next control after each step.
The canvas and colour glow are decorative and hidden from assistive technology. A live region announces progress, answers added, guesses rejected, and party mode.
Text is light on a very dark card for strong contrast, and meaning is never carried by color alone (guesses are text, and the Party button state is announced with aria-pressed).
With the reduced-motion setting on, particles stay still, fireworks and the rainbow trail are turned off, the title and labels do not animate, the page glow does not move, and Party mode changes the palette once instead of cycling.
Users are told that guesses come from preset rules, not real personality analysis.
Party mode is off by default because slowly cycling color is not for everyone.
Ethics and privacy

No answers are saved, sent or tracked. Everything exists in memory and is gone when the page is refreshed. The guesses are intentionally simple and sometimes wrong. They are written to expose how shallow algorithmic assumptions can be, not to analyse anyone.

Connection to course concepts

when we learned about one rule, many outcomes, it kinda sparked my interest for this topic. the idea of the internet remembering your every click, and what the outcome is of that. 

Credits
Concept, writing and design direction: apoorva rao 
No external libraries, images, fonts or audio were used.
I take inspiration from the buzz feed quizzes, so I made my html something like a quiz where you answer questions about yourself and see what the website generates of your personality. except the meaning of mine is the internet stalking you. 
AI Use Note


I used ChatGPT to brainstorm the concept, organize my ideas and explore possible JavaScript interactions. I used Claude to tweak the JavaScript from my concept document because I needed a little help for the party mode and the part where it follows your mouse. After that I changed the colors of both the modes because I wanted it to be more of a rainbow. I tested it out on my computer and from the GitHub pages myself, and I can explain how each part of the code works.

Running locally

Open index.html in a browser. There is nothing to install.
