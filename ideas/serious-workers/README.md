# Serious workers

The people on the map were toys with big heads. This makes them look like the workers in the tomb paintings.

![Before and after](before-and-after.jpg)

**Asked for:** more serious-looking workers.

**Proposed, built on a branch and waiting for a verdict:**

- Real proportions, with knees and elbows that bend. Red-brown skin, white linen kilts, and cropped, bobbed or shaved
  hair, or a linen headcloth.
- Each kind of work has its own movement: hoeing, sowing, cutting grain, digging, grinding flour, picking grapes,
  and carving a stone with mallet and chisel. In most groups a third person walks back and forth with the load.
- Farmers sit on the bank during the flood. Soldiers stand at attention and drill together, with cowhide shields.
- An angry crowd shakes its fists.

The poses come from the masons, carpenters, rope and vineyard scenes in [tomb paintings](../tomb-paintings/).
All of it is made from simple shapes in code, with no AI art.

Code: `src/art/people-models.js` (body parts and tools), `src/movement/poses.js` (how each job moves),
`src/movement/skeleton.js` (joins a pose into a person), `src/movement/people.js` (who stands where).
