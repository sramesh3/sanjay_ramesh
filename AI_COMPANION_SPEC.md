# Phase 3: Intelligent AI Companion and Realistic Personal Avatar

## 1. Current state and objective

My personal portfolio website has been transformed into an immersive automotive-themed experience with cinematic environments, interactive navigation, and creative presentations of my portfolio content.

My website also already contains a personal chatbot.

For the next phase, I want to evaluate and substantially improve the existing chatbot where appropriate, and introduce a realistic digital avatar representing me personally.

The objective is not simply to add an animated character beside a conventional chatbot.

I want to create an intelligent digital companion that feels like a natural inhabitant of the automotive world and accompanies visitors as they explore my portfolio.

Imagine visiting an exclusive private automotive collection where its owner personally welcomes you, answers your questions, guides you between locations, and introduces different aspects of his professional and personal journey.

That owner should be an AI-powered digital representation of me.

For this initial phase, conversations should take place over text.

Do not implement voice cloning, speech recognition, text-to-speech, or real-time audio conversations yet.

However, establish a foundation that makes these capabilities straightforward to introduce in the future.

## 2. Creative and technical freedom

You have substantial creative and technical freedom.

Inspect the current repository and understand the existing chatbot, immersive environments, navigation systems, rendering infrastructure, portfolio content, backend integrations, and application architecture.

You are not required to preserve the chatbot's current implementation, technology stack, model provider, knowledge retrieval strategy, user interface, or architecture.

You may replace or substantially improve existing systems if doing so produces a better result.

Do not unnecessarily rewrite working components.

Make decisions based on quality, accuracy, performance, maintainability, visual fidelity, cost, and the overall visitor experience.

Preserve the existing factual portfolio information, important functionality, immersive environments, links, resume access, and conventional portfolio mode.

The repository is the authoritative source of portfolio content.

Do not assume that examples in this specification represent all of my actual experiences, projects, skills, research, education, or personal information.

## 3. Thoroughly audit the existing chatbot

Before implementing major changes, investigate how the current chatbot functions.

Evaluate:

- The language model and model provider.
- The system prompt and behavioral instructions.
- How portfolio information is supplied to the model.
- Whether retrieval-augmented generation is used.
- How relevant context is selected.
- Conversation history management.
- Response accuracy and factual grounding.
- Response latency.
- Streaming behavior.
- User interface quality.
- Error handling.
- API security.
- Rate limiting.
- Usage costs.
- Deployment compatibility.
- Whether the chatbot can access all current portfolio content.
- Whether updating the portfolio automatically updates the chatbot's knowledge.
- Existing architectural limitations.

Test the existing chatbot with a representative set of questions.

Include straightforward factual questions, questions requiring information from multiple portfolio sections, follow-up questions, ambiguous questions, comparative questions, questions about unavailable information, and attempts to make the chatbot invent facts.

Identify genuine weaknesses and opportunities for improvement.

Do not assume that a more complex architecture is inherently better.

If the existing chatbot performs well, preserve its strongest characteristics and make targeted improvements.

If its architecture is fundamentally limiting, replace it with a more appropriate solution.

Document the findings of the audit.

## 4. Build an authoritative personal knowledge system

The companion should have reliable access to all relevant information already present in the repository.

Thoroughly inspect the actual portfolio content.

Potential information sources include existing structured data, written descriptions, resume files, experiences, projects, education, research, skills, achievements, personal interests, professional links, and other publicly intended portfolio content.

Only use information that is explicitly appropriate for public visitors.

Do not expose private repository content, environment variables, credentials, internal development notes, confidential work materials, or personal information that is not intended for publication.

Establish a reliable knowledge architecture.

Consider approaches such as:

- Structured portfolio data.
- A curated personal knowledge base.
- Relevant context injection.
- Semantic retrieval.
- Retrieval-augmented generation.
- Hybrid keyword and semantic search.
- Metadata-based filtering.
- Context-aware tool calls.

Choose the simplest architecture that achieves excellent response quality.

Do not introduce unnecessary vector databases, embedding infrastructure, or additional services if the portfolio content is small enough to handle accurately through a simpler approach.

Where practical, the chatbot and portfolio should share a canonical source of public content.

Updating an experience or project should not require manually maintaining multiple inconsistent versions of the same information.

## 5. Factual accuracy and grounding

The companion must be trustworthy.

It should accurately represent my actual background and experiences.

Do not allow it to invent:

- Professional accomplishments.
- Technical metrics.
- Employers.
- Projects.
- Skills.
- Academic achievements.
- Research findings.
- Personal opinions.
- Personal interests.
- Future plans.
- Confidential work details.

When information is unavailable, the companion should acknowledge that naturally.

It should distinguish between verified facts, reasonable explanations of those facts, and illustrative examples.

If asked about confidential internship or professional work, it should only discuss information already approved for public presentation in the portfolio.

It should not fabricate technical demonstrations, internal application functionality, or unsupported implementation details.

Where appropriate, responses should provide links or references to relevant portfolio entries.

The goal is to make conversations informative and natural without compromising factual accuracy.

## 6. Companion personality

The AI companion should feel like a thoughtful, approachable, knowledgeable personal host.

It should not sound like a generic customer support chatbot or an excessively enthusiastic AI assistant.

Develop a conversational personality that fits my existing personal presentation and the sophisticated automotive environment.

Possible qualities include:

- Friendly.
- Curious.
- Technically knowledgeable.
- Enthusiastic about engineering.
- Approachable.
- Articulate.
- Natural.
- Confident without exaggeration.
- Helpful without being intrusive.

The companion should be capable of answering both technical and nontechnical questions.

It should adapt its level of detail based on the visitor's interests.

A recruiter asking about professional experience should receive a concise, useful answer.

An engineer asking about technical work should receive a more detailed explanation where the available information supports it.

Do not invent a personal writing style, opinions, preferences, or anecdotes unsupported by available information.

If additional examples of my natural conversational style would improve the companion, document what I could provide later.

The interface should clearly communicate that this is an AI representation of me, not the real person participating in a live conversation.

## 7. Transform the chatbot into an agent capable of interacting with the environment

This is one of the most important requirements.

The companion should not be limited to generating text responses.

It should have the ability to initiate meaningful, supported actions within the immersive portfolio.

Inspect the existing environments, destinations, navigation mechanisms, camera systems, interactive objects, and scene transition architecture.

Determine which actions can be exposed safely to the AI companion.

Potential capabilities include:

- Navigate to an existing portfolio section.
- Navigate to a specific experience.
- Locate and reveal a project.
- Highlight an existing exhibit.
- Return to the main showroom.
- Initiate a supported cinematic transition.
- Open an existing garage.
- Trigger an existing vehicle-based travel sequence.
- Reveal additional information.
- Open the resume interface.
- Present a relevant professional link.
- Start a guided tour.
- Resume an interrupted tour.
- Stop a tour.
- Activate appropriate environmental interactions.
- Change the companion's gesture or animation state.

These are illustrative capabilities.

Choose actions based on what the actual website supports.

Do not hardcode destinations based on assumptions about the portfolio content.

Create a structured action system or tool-calling interface.

The language model should select from explicitly supported, validated actions.

Do not allow the model to execute arbitrary JavaScript, arbitrary shell commands, unrestricted URLs, or unvalidated application instructions.

Validate destination identifiers, action arguments, and current application state.

Ensure that unsupported or failed actions are handled gracefully.

The companion should be able to explain what it is doing and offer alternatives when necessary.

## 8. Context-aware interaction

The companion should understand the visitor's current position within the website.

Where appropriate, provide the conversation system with context such as:

- Current environment.
- Current destination.
- Selected portfolio entry.
- Active exhibit.
- Current navigation state.
- Previous destination.
- Available actions.
- Whether a transition is currently occurring.
- Recent conversation history.
- Guided-tour progress.

This should allow natural contextual questions.

For example, if a visitor is currently viewing an experience and asks, “What did you do here?”, the companion should understand which experience they are referring to.

If the visitor asks, “Show me something similar,” the companion should identify relevant portfolio entries using actual available information.

If the visitor asks, “Take me back,” the companion should understand the appropriate navigation context.

Do not unnecessarily send extensive rendering state or unrelated application data to the language model.

Provide concise, relevant context.

Maintain separation between conversation intelligence and low-level rendering logic.

## 9. Personalized guided tours

Explore the possibility of having the companion act as an intelligent tour guide.

A visitor could ask for a general overview, a quick tour, a technical tour, or a tour focused on a particular area of interest.

The companion should use the actual portfolio content and available destinations to determine a suitable route.

A guided tour could involve:

- Briefly introducing an environment.
- Offering to visit a relevant exhibit.
- Initiating an existing cinematic transition.
- Presenting information at the destination.
- Answering follow-up questions.
- Suggesting another relevant location.
- Continuing through the portfolio.

The tour should be responsive to visitor interests rather than following an unnecessarily rigid script.

Visitors must remain in control.

Allow them to pause, stop, skip, redirect, or leave a guided tour.

Do not unexpectedly move the camera or initiate lengthy navigation sequences when a visitor merely asks a factual question.

For potentially disruptive actions, offer a clear confirmation or an actionable suggestion.

Direct navigation requests can trigger supported actions naturally.

## 10. Introduce a realistic digital avatar representing me

The next major objective is to introduce a realistic digital human representing my appearance.

The avatar should become the visual embodiment of the AI companion.

I am willing to provide photographs, additional visual references, or appropriate recorded footage of myself to create a convincing digital likeness.

However, you should not assume these materials are already available in the repository.

First, inspect the existing rendering architecture and evaluate realistic avatar creation options.

I want the avatar to be as realistic as practically possible.

Avoid cartoon characters, simplistic humanoid geometry, generic robotic assistants, floating profile pictures, and obviously low-quality avatars as the final result.

The character should visually belong inside the existing automotive environment.

The desired appearance is closer to a realistic AAA video game character or cinematic digital human.

Where feasible, the avatar should reproduce my actual facial appearance, hairstyle, body proportions, and general likeness.

Do not infer my appearance without appropriate reference material.

## 11. Evaluate avatar creation and rendering approaches

Investigate suitable current technologies for creating and rendering realistic personal avatars.

Potential approaches include:

- Selfie-generated rigged 3D avatars.
- Multi-view facial reconstruction.
- Photogrammetry.
- 3D scanning.
- Avatar SDK and MetaPerson.
- Avaturn.
- MetaHuman.
- Blender-based character creation and refinement.
- Custom rigged character models.
- Neural avatar rendering.
- Hybrid 3D and video-based avatar approaches.
- Other appropriate technologies.

These are examples, not requirements.

Evaluate available options based on:

- Facial resemblance.
- Overall visual realism.
- Full-body rendering.
- Browser compatibility.
- Animation support.
- Facial expression support.
- Rigging quality.
- Export formats.
- Texture quality.
- Lighting compatibility.
- Runtime performance.
- Integration complexity.
- Licensing.
- Privacy.
- Initial and recurring costs.
- Compatibility with future voice interaction.

Distinguish between an actual rigged 3D character that can inhabit the environment and a generated video avatar that only appears inside a rectangular display.

I am particularly interested in a character capable of existing physically within the automotive world, but remain open to alternative techniques if they produce a substantially better experience.

Do not commit to a paid provider or incur costs without my approval.

Do not upload personal photographs to external services without explicit approval.

## 12. Determine the exact visual references required

If you need photographs, videos, scans, or other reference materials from me, provide a precise asset acquisition plan.

Explain:

- Which avatar creation approach you recommend.
- Why it is appropriate for the existing website.
- What photographs or footage are required.
- The necessary camera angles.
- Recommended lighting conditions.
- Whether neutral expressions are needed.
- Whether full-body photographs are required.
- Whether facial movement recordings are required.
- Whether a phone or dedicated scanning application is needed.
- What file formats should be supplied.
- What asset generation steps I must complete.
- Whether the process requires an external account or service.
- Any costs or licensing limitations.
- How the resulting avatar should be exported and integrated.

Make the process practical.

Do not request unnecessary photographs or recordings.

If avatar creation must wait until I provide references, continue implementing the companion architecture and integration infrastructure using a clearly labeled temporary character or another suitable test asset.

Do not present that temporary character as an accurate representation of me.

Keep original personal reference photographs outside publicly deployed assets and public version control.

## 13. Make the avatar a natural inhabitant of the automotive world

The avatar should not simply appear as a chatbot window over the website.

It should feel physically present within the environment wherever feasible.

Potential interactions include:

- Greeting visitors inside the showroom.
- Standing near an automotive exhibit.
- Walking toward an architectural destination.
- Accompanying visitors through an environment.
- Waiting at a destination after a cinematic transition.
- Gesturing toward relevant objects.
- Turning toward the visitor.
- Looking at a selected exhibit.
- Sitting in an appropriate environment.
- Standing beside a vehicle.
- Interacting with existing environmental objects where supported.
- Appearing naturally in a private lounge or other suitable location.

These are illustrative ideas.

Independently determine the most compelling avatar behavior based on the existing environments and rendering capabilities.

Do not force the avatar to follow a single repetitive behavior pattern in every scene.

Use deliberate character placement, realistic proportions, appropriate camera composition, and environment-aware lighting.

The avatar should not appear to float, slide unnaturally, intersect geometry, or occupy impossible positions.

If continuous character locomotion is impractical for the current architecture, consider scene-specific placements, cinematic transitions, or other visually coherent approaches.

The character does not necessarily need to be visible during every second of navigation.

The important thing is maintaining the believable feeling of an accompanying personal guide.

## 14. Character animation and behavior

Introduce realistic character animation where appropriate.

Potential animation states include:

- Natural idle movement.
- Breathing.
- Blinking.
- Looking toward the visitor.
- Looking toward an exhibit.
- Turning.
- Walking.
- Sitting.
- Standing.
- Greeting gestures.
- Subtle explanatory gestures.
- Pointing.
- Acknowledgment.
- Thinking or considering.
- Returning to an idle state.

Use suitable animation blending and transitions.

Avoid stiff robotic movement, excessive gestures, unnatural looping, exaggerated expressions, and abrupt animation changes.

Character motion should fit the sophistication and realism of the automotive environment.

Do not make the avatar constantly move when the visitor is reading information.

Use restrained, intentional behavior.

Select or create appropriately licensed animation assets.

Where practical, establish a reusable animation state system capable of responding to conversation and navigation events.

## 15. Text-based interaction with the avatar

For this initial phase, all conversation should take place through text.

Design a premium conversation interface that feels naturally integrated into the automotive experience.

Possible approaches include:

- A discreet conversational panel.
- Context-sensitive text appearing near the avatar.
- An elegant companion interface.
- Cinematic subtitle-inspired responses.
- A premium digital concierge interface.
- Expandable conversation history.
- Contextual suggested actions.

You have freedom to develop a more original presentation.

Avoid creating an interface that feels like a generic customer support widget.

The visitor should feel that they are interacting with the character present inside the world.

Maintain excellent readability and usability.

Allow visitors to:

- Ask open-ended questions.
- View the companion's responses.
- Continue a conversation.
- Access relevant suggested actions.
- Minimize or dismiss the conversation interface.
- Restore the conversation interface.
- Navigate independently.
- Disable or hide the companion if desired.

Where appropriate, stream text responses.

Coordinate avatar behavior with conversation state.

For example, the avatar might subtly acknowledge a new question, enter a natural attentive state during response generation, and make restrained explanatory gestures while the response appears.

Do not simulate speech through exaggerated mouth movement when no audio is being played.

## 16. Maintain conversational continuity

The companion should preserve relevant conversation history as visitors navigate between immersive environments.

A visitor should not need to start a new conversation every time they change locations.

Preserve appropriate session-level state, including:

- Recent conversational context.
- Current destination.
- Relevant visitor interests.
- Guided-tour progress.
- Previous supported actions.

Use a reasonable context management strategy.

Avoid unnecessarily transmitting an unlimited conversation history to the model.

Implement appropriate truncation, summarization, or context selection where justified.

Do not create invasive visitor profiles or persist unnecessary personal information.

If persistent memory beyond the current session is considered, make it optional, transparent, and appropriately controlled.

## 17. Visual realism and environmental integration

Maintain the high visual standard of the existing automotive experience.

Pay particular attention to:

- Realistic facial proportions.
- Facial resemblance.
- Skin materials.
- Skin texture quality.
- Hair quality.
- Eyes.
- Clothing.
- Body proportions.
- Character rigging.
- Facial expressions.
- Natural motion.
- Appropriate environmental shadows.
- Contact with the floor.
- Lighting consistency.
- Reflections where appropriate.
- Camera composition.

The avatar should look like it belongs in the same physical environment as the cars and architecture.

Avoid a mismatch where the automotive showroom is photorealistic but the companion looks like a cartoon or a generic game character.

Choose clothing that complements the environment and personal presentation.

Do not assume specific clothing preferences if they are not known.

Make visual customization straightforward.

If the available avatar-generation approach cannot meet the desired realism, clearly explain the limitations and identify a higher-quality path.

Do not falsely claim that a placeholder character is photorealistic or accurately represents me.

## 18. Performance and rendering optimization

A realistic digital human may introduce substantial rendering complexity.

Evaluate the impact on the existing website.

Consider:

- Character geometry complexity.
- Texture resolution.
- Skin shading.
- Hair rendering.
- Facial blendshapes.
- Skeletal animation.
- Animation blending.
- Shadow rendering.
- Character level-of-detail systems.
- Asset compression.
- Lazy loading.
- Adaptive rendering quality.
- Scene-specific avatar visibility.
- Mobile performance.
- Memory usage.

Do not unnecessarily degrade the automotive environment to accommodate the avatar.

Choose a balanced strategy.

Consider loading the high-quality avatar only when it is needed.

Where appropriate, use simpler rendering techniques for distant character views and higher visual detail for close-up interactions.

Provide graceful fallbacks when advanced avatar rendering is unavailable.

The chatbot's text-based functionality should remain available even if the 3D character cannot load.

Measure actual performance where tools are available.

## 19. Cost management and public deployment security

The website will be publicly accessible.

The AI companion must not create uncontrolled API expenses or introduce unnecessary security risks.

Evaluate:

- Model request costs.
- Input and output token usage.
- Conversation length.
- Request frequency.
- Concurrent visitors.
- Abuse prevention.
- Rate limiting.
- API key storage.
- Server-side validation.
- Prompt injection.
- Tool-call validation.
- Input length restrictions.
- Error handling.
- Logging.
- Deployment environment.
- Privacy.

Keep private API credentials server-side.

Do not expose them in client code or public assets.

Restrict the companion to approved, public portfolio information.

Prevent arbitrary tool execution and unauthorized access to application internals.

Consider appropriate per-session and application-wide usage controls.

Provide graceful behavior when usage limits are reached.

Do not silently introduce paid services or recurring infrastructure costs.

Document expected usage costs and meaningful limitations where they can be estimated.

## 20. Prepare for future voice interaction

Do not implement voice interaction during this phase.

However, design the architecture so that future capabilities can be introduced without fundamentally rebuilding the entire companion.

Potential future features include:

- Speech recognition.
- Real-time voice conversations.
- Text-to-speech.
- A voice resembling my own, with appropriate consent.
- Lip synchronization.
- Speech-driven facial animation.
- Natural interruption handling.
- Turn-taking.
- Audio-driven gestures.
- Real-time conversational video.

Keep the conversation engine, avatar renderer, animation controller, action system, and user interface appropriately modular.

Do not overengineer future capabilities that are not currently required.

The immediate goal is an exceptional text-based companion with a realistic visual embodiment.

## 21. Suggested architectural separation

Consider separating the system into logical responsibilities.

Potential components include:

### Companion intelligence

Responsible for conversation, factual grounding, context management, response generation, and deciding when to suggest supported actions.

### Portfolio knowledge

Responsible for authoritative, publicly approved content and retrieval.

### Scene action controller

Responsible for validating and executing supported environment actions.

### Avatar controller

Responsible for character placement, navigation-related behavior, animation states, and visual presence.

### Avatar renderer

Responsible for rendering the actual digital human.

### Conversation interface

Responsible for text input, response streaming, conversation history, suggestions, and visitor controls.

These responsibilities do not need to correspond to specific files, classes, frameworks, or services.

Choose the architecture independently.

The goal is to avoid tightly coupling the chatbot's intelligence to a particular avatar provider or rendering implementation.

Make it possible to replace the avatar model without rewriting the chatbot.

Make it possible to improve the language model without rebuilding the visual character.

## 22. Preserve the existing experience

The companion should enhance the automotive portfolio rather than disrupt it.

Preserve:

- Existing cinematic entrances.
- Existing environments.
- Existing navigation.
- Existing portfolio information.
- Existing interactive experiences.
- Resume access.
- Contact information.
- Professional links.
- Conventional portfolio mode.
- Accessibility features.
- Mobile usability.

The companion should be optional.

Visitors who do not want to interact with an AI should still be able to explore the entire website normally.

Do not force unsolicited conversations or lengthy introductions.

Keep the experience tasteful and nonintrusive.

## 23. Incremental implementation roadmap

Work incrementally.

### Milestone 1: Chatbot audit and improvement

Inspect and test the existing chatbot.

Improve factual accuracy, knowledge access, conversation quality, security, performance, and user interface where necessary.

Establish an appropriate canonical portfolio knowledge source.

### Milestone 2: Environment-aware companion

Introduce context-aware conversation and a validated action system.

Allow the companion to interact with supported navigation and portfolio presentation mechanisms.

Implement meaningful conversation-driven actions.

Establish conversational continuity across environments.

### Milestone 3: Avatar architecture

Evaluate realistic personal avatar creation approaches.

Determine the most appropriate technology for the existing website.

Establish character rendering, placement, and animation infrastructure.

Use a temporary test character if necessary.

Provide exact instructions for obtaining or creating a realistic avatar of me.

### Milestone 4: Personal avatar integration

Once appropriate reference materials and a suitable avatar asset are available, integrate the realistic personal character.

Refine lighting, materials, animation, character placement, and visual realism.

### Milestone 5: Intelligent companion behavior

Coordinate character behavior with conversation and navigation.

Implement suitable greetings, environmental presence, gestures, and guided exploration.

### Milestone 6: Optimization and polish

Refine conversation quality, avatar realism, interaction behavior, loading, security, accessibility, and performance.

Inspect the actual visitor experience.

Do not prioritize the number of implemented features over the quality of the core companion experience.

## 24. Scope of the immediate implementation session

For the first session, prioritize:

1. Inspecting and evaluating the existing chatbot.
2. Identifying its actual weaknesses through representative testing.
3. Implementing meaningful improvements to its intelligence, knowledge grounding, conversation behavior, and security.
4. Establishing context-aware conversation based on the visitor's current environment.
5. Introducing a validated action interface for relevant existing website interactions.
6. Implementing an initial set of useful conversation-driven navigation actions.
7. Evaluating realistic avatar technologies and selecting an appropriate integration strategy.
8. Establishing initial avatar rendering and animation infrastructure where feasible.
9. Implementing an initial visual companion interaction using a suitable test asset if my actual avatar is not yet available.
10. Providing exact instructions for what photographs, recordings, or generated avatar files I should supply.

Do not block all development while waiting for personal reference images.

However, do not spend excessive resources polishing a temporary character that will eventually be replaced.

If the first milestone is completed and sufficient resources remain, proceed with subsequent logical milestones.

Create stable Git checkpoints.

Update the existing development roadmap and create an AI companion-specific implementation document containing architecture, design decisions, current progress, asset requirements, known issues, and continuation instructions.

## 25. Testing and validation

Test the AI companion with representative real portfolio questions.

Evaluate:

- Factual accuracy.
- Relevant retrieval.
- Response completeness.
- Natural conversation.
- Follow-up questions.
- Context awareness.
- Unsupported questions.
- Confidential information requests.
- Prompt injection attempts.
- Invalid action arguments.
- Navigation actions.
- Guided-tour behavior.
- Conversation continuity.
- Error handling.
- API failures.
- Rate limiting.

Use actual portfolio content to construct the test cases.

Do not fabricate expected answers.

Where avatar integration is implemented, visually inspect:

- Character appearance.
- Lighting.
- Shadows.
- Character placement.
- Animation quality.
- Gesture timing.
- Navigation behavior.
- Conversation interface.
- Environmental integration.
- Desktop performance.
- Mobile behavior.
- Rendering fallbacks.

Run relevant builds, type checks, lint checks, and tests.

Do not evaluate visual quality exclusively through source code.

Use browser inspection and screenshots where available.

## 26. Definition of success

The resulting companion should:

- Accurately represent my existing portfolio content.
- Answer questions naturally and intelligently.
- Understand the visitor's current environment.
- Maintain conversation continuity.
- Execute supported navigation actions.
- Offer meaningful guided exploration.
- Visually inhabit the automotive world.
- Eventually resemble my actual appearance as closely as practical.
- Use natural character animation.
- Provide a polished text-based conversation experience.
- Remain optional and nonintrusive.
- Preserve the existing immersive portfolio.
- Be secure and suitable for public deployment.
- Avoid uncontrolled recurring expenses.
- Establish a strong foundation for future voice interaction.

The experience should feel like a visitor is being accompanied through my personal automotive collection by an intelligent digital representation of me.

## 27. Final delivery

At the end of the implementation milestone, provide a concise summary covering:

- Findings from the existing chatbot audit.
- Weaknesses identified.
- Improvements implemented.
- Chosen conversation and knowledge architecture.
- Supported environment actions.
- Avatar technologies evaluated.
- Recommended avatar creation approach.
- Exact personal reference materials required.
- New dependencies.
- Costs and licensing considerations.
- Privacy and security measures.
- Tests performed.
- Visual validation performed.
- Performance considerations.
- Known limitations.
- Remaining implementation milestones.
- Exact next steps for integrating my actual likeness.

Be transparent about anything that could not be implemented or verified.

Do not claim that a temporary character accurately represents me.

Do not claim the chatbot is fully grounded without testing it.

Do not claim photorealistic avatar quality unless the actual rendered implementation supports that assessment.

## Final instruction

Think like an experienced AI engineer, conversational product designer, digital human artist, character animation specialist, graphics engineer, and creative technologist.

I want to create more than a personal chatbot with a visual avatar.

I want an intelligent, believable digital companion that feels like a natural inhabitant of the automotive world.

Give the companion the ability to meaningfully interact with the website, guide visitors, answer questions, and accompany them throughout their experience.

Use the actual repository as the source of truth.

Exercise independent technical and creative judgment.

Prioritize accuracy, realism, natural interaction, visual craftsmanship, and maintainability.

Start with text-based conversations, but establish a foundation for something substantially more immersive in the future.
