# Body activity and exercise discovery

The [React Native body highlighter](https://www.npmjs.com/package/react-native-body-highlighter) supports paired SVG views, individual part colors and press events. The [React muscle highlighter](https://www.npmjs.com/package/react-muscle-highlighter) documents similar intensity levels on web. Gym Buddy uses the native library across Expo platforms and repeats every highlighted region as a labeled button so users can explore the data without relying on color.

The [ExerciseAPI catalogue documentation](https://www.npmjs.com/package/@exerciseapi/mcp-server) describes filtering by target muscle alongside equipment and difficulty. Gym Buddy now indexes both common and anatomical names locally. The same mapping feeds the profile and the exercise library. Tapping Explore related moves opens a prefiltered library with the existing eligibility checks for replacements. No workout data is sent to these providers.

## Reading the map

The window includes today and the previous 6 or 29 local dates. Each logged set contributes one unit split evenly among the listed muscles. A squat followed by a calf raise yields 25% quads, 25% glutes and 50% calves. The three blue levels start at positive activity, 10% and 20%. Individual shares are rounded. Skipped sessions and cool downs contribute nothing. Unknown exercises are counted separately.

These are illustrative training shares. They cannot measure fatigue, injury, recovery, muscle growth or physiological activation. The mapping uses the exercise title because existing set logs store that field. Add stable exercise IDs to new logs before localizing titles.

## Possible follow-ups

- Compare adjacent training windows with counts beside each percentage. This would distinguish a change in exercise mix from an increase in total sets.
