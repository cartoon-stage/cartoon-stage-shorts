# Numbers to aim at

Use them when the user has no reference. When there is one, measure it and use that instead.
The author of the original project measured these on a set of reference shorts at 30 fps (see `NOTICE.md`). We have not repeated the measurements.
They describe one style. They are not a recipe for views.

## Color and light (CIELAB, lightness from 0 to 100)
| What | Aim |
|---|---|
| Median brightness of the frame | 52 or more |
| Darkest 5% / brightest 5% | between 3 and 18 / 88 or more |
| Colorfulness (chroma, 90th percentile) | 52 or more |
| Shadows | violet, never plain gray |
| Lamps | core at 85 or more, a halo and a warm pool on the floor |
| Haze | only with distance |
| Small details | 6 to 10 per shot |

A night scene or a cave will be darker than this on purpose. Then compare it with a night reference.

## Framing
| What | Aim |
|---|---|
| Story shots | the figure takes 25-50% of the height |
| Two people talking | 34-44% |
| Opening | 25-60%, one thing to look at |

## Acting, in frames
| What | Measured |
|---|---|
| Fast action | winds up in 4-6, acts in 1-2, holds 4-7 |
| Gesture | about 6 to act, 8-10 to settle |
| Reaction of the others | 6-9 later |
| Change of face | 1 frame, then it holds |
| Something new | about every 17 |
| Key action | within 2 frames of its word |

## Camera (pixels at 1080 wide)
| What | Measured |
|---|---|
| One move | 22-74 frames, one speed peak |
| Nearly still frames | 9-17% |
| Longest full stop | 13 frames |
| Zoom kick on a real hit | at most 1 frame, about 2% |

## Movement (`checks/still_frame.py`)
| Window | Lowest | Median |
|---|---|---|
| 1 s | 5.27 | 12.23 |
| 0.5 s | 4.17 | 12.04 |

Every window should reach the lowest value. On the finished short, the first 3 seconds should reach the median on average: cuts count.
