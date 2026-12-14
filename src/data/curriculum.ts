import type { PhysicsQuestion } from '../types/kinematics';

export const INITIAL_CURRICULUM: PhysicsQuestion[] = [
  {
    id: 'slot-1-initial',
    slotIndex: 1,
    topicId: 'distance_displacement',
    topicName: 'Distance and displacement',
    difficulty: 'Foundational',
    type: 'mcq',
    prompt:
      'A learner walks 120 m East along a straight school corridor, turns around, and walks 45 m West. What is the learner’s net displacement from the starting point?',
    options: [
      { id: 'a', label: '165 m', value: '165 m' },
      { id: 'b', label: '165 m East', value: '165 m East' },
      { id: 'c', label: '75 m East', value: '75 m East' },
      { id: 'd', label: '75 m West', value: '75 m West' },
    ],
    correctOptionId: 'c',
    correctAnswerDisplay: '75 m East',
    hint: 'Choose East as positive (+). Add the two displacement vectors with their signs, and remember displacement requires a direction.',
    visualSimPreset: { vi: 3, a: 0, dt: 6, label: 'Straight-line displacement vs path length' },
    misconceptionMap: {
      a: '165 m is the total distance (a scalar), not the net displacement (a vector with direction).',
      b: 'Adding 120 m + 45 m gives total distance; because the learner turned West, the second leg opposes the first.',
      d: 'The learner walked further East (120 m) than West (45 m), so the final position remains East of the start.',
    },
    workedSolution: {
      encouragement: 'Great effort! Distinguishing distance from vector displacement is the foundation of all kinematics.',
      step1Understand: 'We need the net straight-line change in position (displacement), including both magnitude and direction, from the starting point to the final point.',
      step2Known: ['Δx₁ = 120 m East (+120 m)', 'Δx₂ = 45 m West (−45 m)'],
      step3Unknown: 'Net displacement (Δx) with direction',
      step4Formula: 'Δx = Δx₁ + Δx₂ (taking East as the positive direction)',
      step4Reason: 'Displacement is a vector sum of individual position changes along the straight line.',
      step5Substitute: 'Δx = (+120 m) + (−45 m)',
      step6Calculate: ['Δx = 120 − 45 = +75 m'],
      step7FinalAnswer: '75 m East',
      step8Mistake: 'A common trap is adding the magnitudes (120 + 45 = 165 m), which gives total distance rather than net displacement, or forgetting to check which direction had the larger magnitude.',
      step9ExamTip: 'In IEB exams, immediately write "Take East as positive (+)" at the top of your working so vector signs never catch you out.',
      step10NextNote: 'Try an equivalent displacement problem with fresh distances to lock in this skill.',
    },
  },
  {
    id: 'slot-2-initial',
    slotIndex: 2,
    topicId: 'speed_velocity',
    topicName: 'Speed and velocity',
    difficulty: 'Foundational',
    type: 'numerical',
    prompt:
      'A cyclist rides 36 km due North along a straight coastal road in 1,5 hours. Calculate the magnitude of the cyclist’s average velocity in m·s⁻¹ (round to 2 decimal places if needed).',
    expectedNumber: 6.67,
    tolerance: 0.08,
    unit: 'm·s⁻¹',
    correctAnswerDisplay: '6,67 m·s⁻¹',
    hint: 'First convert 36 km to metres (× 1000) and 1,5 hours to seconds (× 3600), or find km·h⁻¹ and divide by 3,6.',
    visualSimPreset: { vi: 6.67, a: 0, dt: 6, label: 'Constant velocity motion' },
    misconceptionMap: {
      '24': '24 is the velocity in km·h⁻¹ (36 ÷ 1,5). Remember to convert km·h⁻¹ to m·s⁻¹ by dividing by 3,6!',
      '0.0067': 'Check your unit conversion: 36 km = 36 000 m, not 36 m.',
    },
    workedSolution: {
      encouragement: 'Unit conversions trip up many Grade 11 learners at first — once you master dividing by 3,6, you will ace these every time!',
      step1Understand: 'Find the magnitude of the cyclist’s constant-direction average velocity in standard SI units (m·s⁻¹).',
      step2Known: ['Δx = 36 km = 36 000 m North', 'Δt = 1,5 h = 1,5 × 3 600 s = 5 400 s'],
      step3Unknown: 'Magnitude of velocity (v) in m·s⁻¹',
      step4Formula: 'v = Δx ÷ Δt',
      step4Reason: 'Velocity equals displacement divided by time taken, expressed in SI units.',
      step5Substitute: 'v = 36 000 m ÷ 5 400 s',
      step6Calculate: ['v = 20 ÷ 3', 'v ≈ 6,67 m·s⁻¹ (or divide 24 km·h⁻¹ by 3,6 = 6,67 m·s⁻¹)'],
      step7FinalAnswer: '6,67 m·s⁻¹',
      step8Mistake: 'Leaving the answer in km·h⁻¹ (24 km·h⁻¹) or forgetting to convert hours into seconds changes the value completely.',
      step9ExamTip: 'Quick IEB check: km·h⁻¹ ÷ 3,6 = m·s⁻¹. Always check that your answer in m·s⁻¹ is smaller than the km·h⁻¹ number.',
      step10NextNote: 'Solve the new unit-conversion velocity problem independently to clear this flag.',
    },
  },
  {
    id: 'slot-3-initial',
    slotIndex: 3,
    topicId: 'average_velocity',
    topicName: 'Average velocity',
    difficulty: 'Foundational',
    type: 'numerical',
    prompt:
      'A runner sprints 100 m East in 12 s and then jogs 60 m West in 20 s along a straight track. Calculate the runner’s average velocity (enter magnitude and select direction).',
    expectedNumber: 1.25,
    tolerance: 0.03,
    unit: 'm·s⁻¹',
    requiresDirection: true,
    directionOptions: ['East', 'West'],
    expectedDirection: 'East',
    correctAnswerDisplay: '1,25 m·s⁻¹ East',
    hint: 'Average velocity = (Net Displacement) ÷ (Total Time). Be careful not to average the two individual speeds!',
    visualSimPreset: { vi: 5, a: -0.5, dt: 8, label: 'Multi-leg displacement vs total time' },
    workedSolution: {
      encouragement: 'Average velocity over two legs is a classic IEB exam favourite. Let us break down the vector net displacement!',
      step1Understand: 'Calculate the runner’s average velocity for the entire two-part motion, including direction.',
      step2Known: ['Leg 1: Δx₁ = +100 m (East), Δt₁ = 12 s', 'Leg 2: Δx₂ = −60 m (West), Δt₂ = 20 s'],
      step3Unknown: 'Average velocity (v_ave) and its direction',
      step4Formula: 'v_ave = Δx_total ÷ Δt_total',
      step4Reason: 'Average velocity always uses total net displacement divided by total elapsed time.',
      step5Substitute: 'v_ave = (100 − 60) ÷ (12 + 20)',
      step6Calculate: ['Δx_total = +40 m (East)', 'Δt_total = 32 s', 'v_ave = 40 ÷ 32 = +1,25 m·s⁻¹'],
      step7FinalAnswer: '1,25 m·s⁻¹ East',
      step8Mistake: 'Adding 100 + 60 = 160 m computes average speed (5 m·s⁻¹), or averaging the two separate speeds (8,33 and 3,0) ignores unequal time intervals and opposite directions.',
      step9ExamTip: 'Never average two velocities with (v₁ + v₂)/2 unless acceleration is uniform! Always use total displacement ÷ total time.',
      step10NextNote: 'Now solve a fresh multi-leg average velocity question on your own.',
    },
  },
  {
    id: 'slot-4-initial',
    slotIndex: 4,
    topicId: 'acceleration',
    topicName: 'Acceleration',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt:
      'A Gautrain accelerates uniformly from rest to a velocity of 27 m·s⁻¹ North in 9 s. Calculate the magnitude of the train’s acceleration in m·s⁻².',
    expectedNumber: 3,
    tolerance: 0.05,
    unit: 'm·s⁻²',
    correctAnswerDisplay: '3 m·s⁻²',
    hint: 'The key phrase "from rest" tells you v_i = 0 m·s⁻¹. Use the definition a = (v_f − v_i) / Δt.',
    visualSimPreset: { vi: 0, a: 3, dt: 9, label: 'Uniform acceleration from rest' },
    workedSolution: {
      encouragement: 'Spot-on effort — recognising hidden physics phrases like "from rest" is a superpower!',
      step1Understand: 'Find the constant rate at which the Gautrain’s velocity increases every second.',
      step2Known: ['v_i = 0 m·s⁻¹ ("from rest")', 'v_f = 27 m·s⁻¹ North', 'Δt = 9 s'],
      step3Unknown: 'Acceleration magnitude (a) in m·s⁻²',
      step4Formula: 'a = (v_f − v_i) ÷ Δt',
      step4Reason: 'Acceleration is the rate of change of velocity over the time interval.',
      step5Substitute: 'a = (27 − 0) ÷ 9',
      step6Calculate: ['a = 27 ÷ 9 = 3 m·s⁻²'],
      step7FinalAnswer: '3 m·s⁻²',
      step8Mistake: 'Multiplying 27 × 9 instead of dividing, or forgetting that acceleration has units m·s⁻², causes incorrect answers.',
      step9ExamTip: '"Starts from rest" always means v_i = 0 m·s⁻¹, and "comes to rest" always means v_f = 0 m·s⁻¹.',
      step10NextNote: 'Try the next acceleration calculation with different values.',
    },
  },
  {
    id: 'slot-5-initial',
    slotIndex: 5,
    topicId: 'final_velocity',
    topicName: 'Calculating final velocity',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt:
      'A bakkie travelling at 14 m·s⁻¹ East accelerates uniformly at 2,5 m·s⁻² East for 6 s. Calculate the magnitude of its final velocity in m·s⁻¹.',
    expectedNumber: 29,
    tolerance: 0.1,
    unit: 'm·s⁻¹',
    correctAnswerDisplay: '29 m·s⁻¹',
    hint: 'You know v_i, a, and Δt, and displacement Δx is not needed. Pick the equation of motion without Δx.',
    visualSimPreset: { vi: 14, a: 2.5, dt: 6, label: 'Uniform acceleration with initial velocity' },
    workedSolution: {
      encouragement: 'Choosing the right equation of motion gets much faster once you list which variable is missing!',
      step1Understand: 'Determine the bakkie’s velocity after accelerating at 2,5 m·s⁻² for 6 seconds from an initial 14 m·s⁻¹.',
      step2Known: ['v_i = +14 m·s⁻¹ (East)', 'a = +2,5 m·s⁻² (East)', 'Δt = 6 s'],
      step3Unknown: 'Final velocity magnitude (v_f) in m·s⁻¹',
      step4Formula: 'v_f = v_i + aΔt',
      step4Reason: 'Displacement (Δx) is neither given nor asked, so v_f = v_i + aΔt connects all three known quantities directly.',
      step5Substitute: 'v_f = 14 + (2,5)(6)',
      step6Calculate: ['v_f = 14 + 15', 'v_f = 29 m·s⁻¹'],
      step7FinalAnswer: '29 m·s⁻¹',
      step8Mistake: 'Computing only aΔt = 15 m·s⁻¹ gives the *change* in velocity, forgetting to add the initial velocity v_i = 14 m·s⁻¹.',
      step9ExamTip: 'Always double-check whether the object started from rest or already had an initial velocity v_i.',
      step10NextNote: 'Solve a fresh final-velocity scenario independently to master this slot.',
    },
  },
  {
    id: 'slot-6-initial',
    slotIndex: 6,
    topicId: 'displacement_equations',
    topicName: 'Calculating displacement using equations of motion',
    difficulty: 'Intermediate',
    type: 'numerical',
    prompt:
      'A minibus taxi has an initial velocity of 4 m·s⁻¹ and accelerates uniformly at 3 m·s⁻² for 8 s along a straight road. Calculate its displacement during this 8 s interval in metres.',
    expectedNumber: 128,
    tolerance: 0.5,
    unit: 'm',
    correctAnswerDisplay: '128 m',
    hint: 'You know v_i, a, and Δt, and want Δx without knowing v_f. Use Δx = v_iΔt + ½a(Δt)².',
    visualSimPreset: { vi: 4, a: 3, dt: 8, label: 'Quadratic position growth under constant acceleration' },
    workedSolution: {
      encouragement: 'Quadratic motion equations take care — watch that ½ and the squared time term!',
      step1Understand: 'Find the total displacement covered by the accelerating taxi over 8 seconds.',
      step2Known: ['v_i = 4 m·s⁻¹', 'a = 3 m·s⁻²', 'Δt = 8 s'],
      step3Unknown: 'Displacement (Δx) in m',
      step4Formula: 'Δx = v_iΔt + ½a(Δt)²',
      step4Reason: 'Final velocity (v_f) is not provided, and this equation directly solves for Δx using v_i, a, and Δt.',
      step5Substitute: 'Δx = (4)(8) + ½(3)(8)²',
      step6Calculate: ['(4)(8) = 32 m', '½(3)(64) = 1,5 × 64 = 96 m', 'Δx = 32 + 96 = 128 m'],
      step7FinalAnswer: '128 m',
      step8Mistake: 'Common errors include forgetting the ½ factor (getting 32 + 192 = 224 m) or forgetting to square Δt = 8 (getting 32 + 12 = 44 m).',
      step9ExamTip: 'Check order of operations: square Δt FIRST, then multiply by a and by 0,5, then add v_iΔt.',
      step10NextNote: 'Apply this equation to a new set of numbers to earn your green Mastery check.',
    },
  },
  {
    id: 'slot-7-initial',
    slotIndex: 7,
    topicId: 'calculating_time',
    topicName: 'Calculating time',
    difficulty: 'Advanced',
    type: 'numerical',
    prompt:
      'A sprinter accelerates uniformly from 2 m·s⁻¹ to 10 m·s⁻¹ over a straight displacement of 30 m. Calculate the time taken in seconds.',
    expectedNumber: 5,
    tolerance: 0.05,
    unit: 's',
    correctAnswerDisplay: '5 s',
    hint: 'Notice that acceleration (a) is not given! Which equation of motion has v_i, v_f, Δx, and Δt?',
    visualSimPreset: { vi: 2, a: 1.6, dt: 5, label: 'Finding time from velocities and displacement' },
    workedSolution: {
      encouragement: 'Smart problem-solving means picking the cleanest formula — no need to compute acceleration unless you want to!',
      step1Understand: 'Determine how many seconds the sprinter takes while accelerating uniformly from 2 m·s⁻¹ to 10 m·s⁻¹ across 30 m.',
      step2Known: ['v_i = 2 m·s⁻¹', 'v_f = 10 m·s⁻¹', 'Δx = 30 m'],
      step3Unknown: 'Time interval (Δt) in s',
      step4Formula: 'Δx = ½(v_i + v_f)Δt',
      step4Reason: 'Acceleration is not given, and this formula relates Δx, v_i, v_f, and Δt in one clean step.',
      step5Substitute: '30 = ½(2 + 10)Δt',
      step6Calculate: ['30 = ½(12)Δt', '30 = 6Δt', 'Δt = 30 ÷ 6 = 5 s'],
      step7FinalAnswer: '5 s',
      step8Mistake: 'Dividing 30 by v_f (30 ÷ 10 = 3 s) wrongly assumes the sprinter ran at 10 m·s⁻¹ for the entire 30 m instead of accelerating smoothly from 2 m·s⁻¹.',
      step9ExamTip: 'Whenever acceleration is missing from a uniform-acceleration question, reach straight for Δx = ½(v_i + v_f)Δt.',
      step10NextNote: 'Try an independent time calculation to clear the flag on this slot.',
    },
  },
  {
    id: 'slot-8-initial',
    slotIndex: 8,
    topicId: 'deceleration_stopping',
    topicName: 'Deceleration and stopping distance',
    difficulty: 'Advanced',
    type: 'numerical',
    prompt:
      'A motorist drives along the N1 highway at 90 km·h⁻¹ (25 m·s⁻¹). Seeing a hazard ahead, she brakes with a uniform deceleration of 5 m·s⁻² until the car comes to a complete stop. Calculate the braking distance in metres.',
    expectedNumber: 62.5,
    tolerance: 0.5,
    unit: 'm',
    correctAnswerDisplay: '62,5 m',
    hint: 'Coming to a complete stop means v_f = 0 m·s⁻¹, and deceleration means a = −5 m·s⁻². Time is not given, so use v_f² = v_i² + 2aΔx.',
    visualSimPreset: { vi: 25, a: -5, dt: 5, label: 'Braking to rest under negative acceleration' },
    workedSolution: {
      encouragement: 'Braking and stopping distance problems are high-yield Grade 11 IEB exam questions — you are building real exam skill here!',
      step1Understand: 'Calculate how far the car travels from the moment the brakes are applied until it reaches 0 m·s⁻¹.',
      step2Known: ['v_i = +25 m·s⁻¹ (motion direction +)', 'v_f = 0 m·s⁻¹ (comes to stop)', 'a = −5 m·s⁻² (decelerating)'],
      step3Unknown: 'Braking displacement (Δx) in m',
      step4Formula: 'v_f² = v_i² + 2aΔx',
      step4Reason: 'Time (Δt) is not given; this time-independent equation connects initial velocity, final velocity, acceleration, and displacement.',
      step5Substitute: '0² = (25)² + 2(−5)Δx',
      step6Calculate: ['0 = 625 − 10Δx', '10Δx = 625', 'Δx = 62,5 m'],
      step7FinalAnswer: '62,5 m',
      step8Mistake: 'Using a = +5 m·s⁻² yields a negative distance, or forgetting to square v_i = 25 (giving 25 ÷ 10 = 2,5 m) severely underestimates stopping distance.',
      step9ExamTip: 'Deceleration always means acceleration is in the OPPOSITE direction to motion. Give v_i a (+) sign and a a (−) sign.',
      step10NextNote: 'Practise another N1 braking scenario with fresh speeds and deceleration.',
    },
  },
  {
    id: 'slot-9-initial',
    slotIndex: 9,
    topicId: 'position_time_graphs',
    topicName: 'Position-time graphs',
    difficulty: 'Advanced',
    type: 'numerical',
    prompt:
      'The position-time (x–t) graph below represents a delivery drone flying along a straight line. Calculate the velocity of the drone during the interval t = 7 s to t = 11 s in m·s⁻¹ (include a negative sign if moving in the negative direction).',
    expectedNumber: -8,
    tolerance: 0.1,
    unit: 'm·s⁻¹',
    correctAnswerDisplay: '−8 m·s⁻¹',
    hint: 'On a position-time (x–t) graph, velocity equals the GRADIENT (slope): v = (x_final − x_initial) ÷ (t_final − t_initial).',
    visualSimPreset: { vi: -8, a: 0, dt: 4, label: 'Negative constant velocity on x-t graph' },
    graphSpec: {
      kind: 'position-time',
      title: 'Position-Time (x–t) Graph: Delivery Drone',
      xLabel: 'Time Δt (s)',
      yLabel: 'Position x (m)',
      yUnit: 'm',
      highlightInterval: [7, 11],
      points: [
        { t: 0, value: 0 },
        { t: 4, value: 24 },
        { t: 7, value: 24 },
        { t: 11, value: -8 },
      ],
    },
    workedSolution: {
      encouragement: 'Graph questions are worth huge marks in IEB Physics! Once you link gradient to velocity, x–t graphs become super intuitive.',
      step1Understand: 'Find the drone’s velocity between t = 7 s and t = 11 s from the slope of the position-time graph.',
      step2Known: ['At t₁ = 7 s, x₁ = +24 m', 'At t₂ = 11 s, x₂ = −8 m'],
      step3Unknown: 'Velocity (v) during t = 7 s to 11 s',
      step4Formula: 'v = gradient = (x₂ − x₁) ÷ (t₂ − t₁)',
      step4Reason: 'The gradient of a position-time graph always represents velocity.',
      step5Substitute: 'v = (−8 − 24) ÷ (11 − 7)',
      step6Calculate: ['Δx = −8 − 24 = −32 m', 'Δt = 11 − 7 = 4 s', 'v = −32 ÷ 4 = −8 m·s⁻¹'],
      step7FinalAnswer: '−8 m·s⁻¹',
      step8Mistake: 'Reading only the final y-value (−8 ÷ 11) or calculating (−8 − 0)/4 misses that the drone started that segment at x = +24 m, not x = 0.',
      step9ExamTip: 'Always read BOTH coordinates (t₁, x₁) and (t₂, x₂) of the highlighted straight-line segment before computing gradient.',
      step10NextNote: 'Try reading the gradient from a fresh x–t graph segment.',
    },
  },
  {
    id: 'slot-10-initial',
    slotIndex: 10,
    topicId: 'velocity_time_graphs',
    topicName: 'Velocity-time graphs (gradients and areas)',
    difficulty: 'Exam Application',
    type: 'numerical',
    prompt:
      'The velocity-time (v–t) graph below shows the motion of an electric test vehicle over 14 s. Calculate the total displacement of the vehicle over the full 14 s journey in metres.',
    expectedNumber: 160,
    tolerance: 1,
    unit: 'm',
    correctAnswerDisplay: '160 m',
    hint: 'On a velocity-time (v–t) graph, displacement equals the AREA under the graph! Split the shape into two triangles and a central rectangle.',
    visualSimPreset: { vi: 0, a: 4, dt: 4, label: 'Area under v-t graph equals displacement' },
    graphSpec: {
      kind: 'velocity-time',
      title: 'Velocity-Time (v–t) Graph: Electric Test Vehicle',
      xLabel: 'Time Δt (s)',
      yLabel: 'Velocity v (m·s⁻¹)',
      yUnit: 'm·s⁻¹',
      highlightInterval: [0, 14],
      points: [
        { t: 0, value: 0 },
        { t: 4, value: 16 },
        { t: 10, value: 16 },
        { t: 14, value: 0 },
      ],
    },
    workedSolution: {
      encouragement: 'This is a full exam-level v–t graph problem! Splitting the area under the graph into clean geometric shapes makes it easy.',
      step1Understand: 'Calculate the vehicle’s total displacement from t = 0 s to t = 14 s using the velocity-time graph.',
      step2Known: [
        '0 to 4 s: triangle with base 4 s and height 16 m·s⁻¹',
        '4 to 10 s: rectangle with width (10 − 4) = 6 s and height 16 m·s⁻¹',
        '10 to 14 s: triangle with base (14 − 10) = 4 s and height 16 m·s⁻¹',
      ],
      step3Unknown: 'Total displacement (Δx) in m',
      step4Formula: 'Δx = Area under v–t graph = Area₁ + Area₂ + Area₃',
      step4Reason: 'The area between a velocity-time curve and the time axis equals displacement.',
      step5Substitute: 'Δx = ½(4)(16) + (6)(16) + ½(4)(16)',
      step6Calculate: ['Area₁ = 32 m', 'Area₂ = 96 m', 'Area₃ = 32 m', 'Δx = 32 + 96 + 32 = 160 m'],
      step7FinalAnswer: '160 m',
      step8Mistake: 'Multiplying 14 × 16 = 224 m treats the whole graph as a rectangle, ignoring the triangular acceleration and braking ramps.',
      step9ExamTip: 'On a v–t graph: Gradient = acceleration; Area = displacement. Write out each geometric shape’s area separately for method marks!',
      step10NextNote: 'Solve one more v–t graph area challenge with new values to achieve mastery.',
    },
  },
];

export function generateEquivalentVariant(slotIndex: number, variantIndex: number): PhysicsQuestion {
  const vIdx = Math.max(0, variantIndex);

  switch (slotIndex) {
    case 1: {
      const sets = [
        { d1: 180, d2: 65, dir1: 'East', dir2: 'West', ans: '115 m East', ansId: 'c', dist: 245, wrongDir: '115 m West' },
        { d1: 95, d2: 140, dir1: 'East', dir2: 'West', ans: '45 m West', ansId: 'd', dist: 235, wrongDir: '45 m East' },
        { d1: 210, d2: 85, dir1: 'North', dir2: 'South', ans: '125 m North', ansId: 'c', dist: 295, wrongDir: '125 m South' },
      ];
      const s = sets[vIdx % sets.length];
      const mag = Math.abs(s.d1 - s.d2);
      const netDir = s.d1 >= s.d2 ? s.dir1 : s.dir2;
      const options = [
        { id: 'a', label: `${s.dist} m`, value: `${s.dist} m` },
        { id: 'b', label: `${s.dist} m ${s.dir1}`, value: `${s.dist} m ${s.dir1}` },
        { id: 'c', label: `${mag} m ${s.dir1}`, value: `${mag} m ${s.dir1}` },
        { id: 'd', label: `${mag} m ${s.dir2}`, value: `${mag} m ${s.dir2}` },
      ];
      return {
        ...INITIAL_CURRICULUM[0],
        id: `slot-1-v${vIdx}`,
        prompt: `A hiker walks ${s.d1} m ${s.dir1} along a straight trail, turns around, and walks ${s.d2} m ${s.dir2}. What is the hiker’s net displacement from the starting point?`,
        options,
        correctOptionId: s.ansId,
        correctAnswerDisplay: s.ans,
        workedSolution: {
          encouragement: 'Let us walk through this fresh displacement vector carefully.',
          step1Understand: 'Find the straight-line net change in position with direction.',
          step2Known: [`Δx₁ = +${s.d1} m (${s.dir1})`, `Δx₂ = −${s.d2} m (${s.dir2})`],
          step3Unknown: 'Net displacement (Δx)',
          step4Formula: `Δx = Δx₁ + Δx₂ (taking ${s.dir1} as positive)`,
          step4Reason: 'Opposite directions subtract in vector addition.',
          step5Substitute: `Δx = (+${s.d1}) + (−${s.d2})`,
          step6Calculate: [`Δx = ${s.d1 - s.d2} m`, `Magnitude = ${mag} m ${netDir}`],
          step7FinalAnswer: `${mag} m ${netDir}`,
          step8Mistake: `${s.dist} m is total distance, while ${s.wrongDir} reverses the net direction.`,
          step9ExamTip: 'Always compare which leg had the larger magnitude before choosing the final vector direction.',
          step10NextNote: 'Try another variant if needed until it feels effortless!',
        },
      };
    }

    case 2: {
      const sets = [
        { km: 54, hrs: 2, ans: 7.5 },
        { km: 63, hrs: 1.5, ans: 11.67 },
        { km: 72, hrs: 2.5, ans: 8 },
        { km: 45, hrs: 1.5, ans: 8.33 },
      ];
      const s = sets[vIdx % sets.length];
      const hrsText = String(s.hrs).replace('.', ',');
      const m = s.km * 1000;
      const sec = s.hrs * 3600;
      return {
        ...INITIAL_CURRICULUM[1],
        id: `slot-2-v${vIdx}`,
        prompt: `A delivery van drives ${s.km} km due East along a straight highway in ${hrsText} hours. Calculate the magnitude of its average velocity in m·s⁻¹ (round to 2 decimal places if needed).`,
        expectedNumber: s.ans,
        correctAnswerDisplay: `${String(s.ans).replace('.', ',')} m·s⁻¹`,
        workedSolution: {
          encouragement: 'Convert both km to m and hours to seconds cleanly!',
          step1Understand: 'Calculate the magnitude of the van’s average velocity in SI units (m·s⁻¹).',
          step2Known: [`Δx = ${s.km} km = ${m.toLocaleString('en-ZA')} m`, `Δt = ${hrsText} h = ${sec.toLocaleString('en-ZA')} s`],
          step3Unknown: 'Velocity magnitude (v) in m·s⁻¹',
          step4Formula: 'v = Δx ÷ Δt',
          step4Reason: 'Average velocity equals displacement divided by time in SI units.',
          step5Substitute: `v = ${m} ÷ ${sec}`,
          step6Calculate: [`v = ${s.ans} m·s⁻¹`],
          step7FinalAnswer: `${String(s.ans).replace('.', ',')} m·s⁻¹`,
          step8Mistake: 'Leaving the answer in km·h⁻¹ without dividing by 3,6 gives a number 3,6 times too large.',
          step9ExamTip: '1 hour = 3 600 s and 1 km = 1 000 m.',
          step10NextNote: 'Retry with a fresh speed conversion if needed.',
        },
      };
    }

    case 3: {
      const sets = [
        { d1: 150, t1: 15, d2: 50, t2: 25, ans: 2.5, dir: 'East' },
        { d1: 80, t1: 10, d2: 140, t2: 20, ans: 2, dir: 'West' },
        { d1: 180, t1: 18, d2: 90, t2: 12, ans: 3, dir: 'East' },
      ];
      const s = sets[vIdx % sets.length];
      const net = s.d1 - s.d2;
      const totT = s.t1 + s.t2;
      return {
        ...INITIAL_CURRICULUM[2],
        id: `slot-3-v${vIdx}`,
        prompt: `A cyclist rides ${s.d1} m East in ${s.t1} s and then rides ${s.d2} m West in ${s.t2} s along a straight road. Calculate the cyclist’s average velocity (enter magnitude and select direction).`,
        expectedNumber: s.ans,
        expectedDirection: s.dir,
        correctAnswerDisplay: `${String(s.ans).replace('.', ',')} m·s⁻¹ ${s.dir}`,
        workedSolution: {
          encouragement: 'Remember: net displacement uses vector signs, and total time adds both legs.',
          step1Understand: 'Find the cyclist’s overall average velocity with direction.',
          step2Known: [`Leg 1: +${s.d1} m in ${s.t1} s`, `Leg 2: −${s.d2} m in ${s.t2} s`],
          step3Unknown: 'Average velocity (v_ave) and direction',
          step4Formula: 'v_ave = Δx_total ÷ Δt_total',
          step4Reason: 'Average velocity uses net displacement over total elapsed time.',
          step5Substitute: `v_ave = (${s.d1} − ${s.d2}) ÷ (${s.t1} + ${s.t2})`,
          step6Calculate: [`Δx_total = ${net} m`, `Δt_total = ${totT} s`, `v_ave = ${net / totT} m·s⁻¹`],
          step7FinalAnswer: `${String(s.ans).replace('.', ',')} m·s⁻¹ ${s.dir}`,
          step8Mistake: 'Adding distances gives average speed, and ignoring the negative sign loses the correct direction.',
          step9ExamTip: 'Check the sign of Δx_total: positive means East, negative means West.',
          step10NextNote: 'Try again to master multi-leg average velocity.',
        },
      };
    }

    case 4: {
      const sets = [
        { vi: 4, vf: 28, dt: 6, a: 4 },
        { vi: 6, vf: 30, dt: 8, a: 3 },
        { vi: 5, vf: 29, dt: 6, a: 4 },
        { vi: 3, vf: 25.5, dt: 9, a: 2.5 },
      ];
      const s = sets[vIdx % sets.length];
      return {
        ...INITIAL_CURRICULUM[3],
        id: `slot-4-v${vIdx}`,
        prompt: `A train increases its velocity uniformly from ${String(s.vi).replace('.', ',')} m·s⁻¹ North to ${String(s.vf).replace('.', ',')} m·s⁻¹ North in ${s.dt} s. Calculate the magnitude of its acceleration in m·s⁻².`,
        expectedNumber: s.a,
        correctAnswerDisplay: `${String(s.a).replace('.', ',')} m·s⁻²`,
        visualSimPreset: { vi: s.vi, a: s.a, dt: s.dt, label: 'Uniform train acceleration' },
        workedSolution: {
          encouragement: 'Always subtract initial velocity from final velocity first!',
          step1Understand: 'Calculate the constant acceleration from the change in velocity over time.',
          step2Known: [`v_i = ${s.vi} m·s⁻¹`, `v_f = ${s.vf} m·s⁻¹`, `Δt = ${s.dt} s`],
          step3Unknown: 'Acceleration (a) in m·s⁻²',
          step4Formula: 'a = (v_f − v_i) ÷ Δt',
          step4Reason: 'Acceleration is the change in velocity divided by elapsed time.',
          step5Substitute: `a = (${s.vf} − ${s.vi}) ÷ ${s.dt}`,
          step6Calculate: [`Δv = ${s.vf - s.vi} m·s⁻¹`, `a = ${s.a} m·s⁻²`],
          step7FinalAnswer: `${String(s.a).replace('.', ',')} m·s⁻²`,
          step8Mistake: 'Using v_f ÷ Δt forgets to subtract the initial velocity v_i.',
          step9ExamTip: 'Check units: (m·s⁻¹) ÷ s gives m·s⁻².',
          step10NextNote: 'Practise one more acceleration problem to resolve this slot.',
        },
      };
    }

    case 5: {
      const sets = [
        { vi: 8, a: 3.5, dt: 4, vf: 22 },
        { vi: 12, a: 1.5, dt: 10, vf: 27 },
        { vi: 18, a: 2.5, dt: 8, vf: 38 },
      ];
      const s = sets[vIdx % sets.length];
      return {
        ...INITIAL_CURRICULUM[4],
        id: `slot-5-v${vIdx}`,
        prompt: `A truck travelling at ${s.vi} m·s⁻¹ East accelerates uniformly at ${String(s.a).replace('.', ',')} m·s⁻² East for ${s.dt} s. Calculate the magnitude of its final velocity in m·s⁻¹.`,
        expectedNumber: s.vf,
        correctAnswerDisplay: `${s.vf} m·s⁻¹`,
        visualSimPreset: { vi: s.vi, a: s.a, dt: s.dt, label: 'Final velocity growth' },
        workedSolution: {
          encouragement: 'Use v_f = v_i + aΔt cleanly step by step.',
          step1Understand: 'Find the truck’s velocity after accelerating for the given duration.',
          step2Known: [`v_i = ${s.vi} m·s⁻¹`, `a = ${s.a} m·s⁻²`, `Δt = ${s.dt} s`],
          step3Unknown: 'Final velocity (v_f)',
          step4Formula: 'v_f = v_i + aΔt',
          step4Reason: 'Connects v_i, a, Δt, and v_f without needing Δx.',
          step5Substitute: `v_f = ${s.vi} + (${s.a})(${s.dt})`,
          step6Calculate: [`aΔt = ${s.a * s.dt}`, `v_f = ${s.vi} + ${s.a * s.dt} = ${s.vf} m·s⁻¹`],
          step7FinalAnswer: `${s.vf} m·s⁻¹`,
          step8Mistake: 'Forgetting to add v_i gives only the change in velocity rather than the final velocity.',
          step9ExamTip: 'Sanity check: positive acceleration in the direction of motion means v_f > v_i.',
          step10NextNote: 'Try this final velocity problem independently.',
        },
      };
    }

    case 6: {
      const sets = [
        { vi: 5, a: 2, dt: 10, dx: 150 },
        { vi: 6, a: 4, dt: 5, dx: 80 },
        { vi: 2, a: 3, dt: 6, dx: 66 },
      ];
      const s = sets[vIdx % sets.length];
      const term1 = s.vi * s.dt;
      const term2 = 0.5 * s.a * s.dt * s.dt;
      return {
        ...INITIAL_CURRICULUM[5],
        id: `slot-6-v${vIdx}`,
        prompt: `A car enters a straight highway at ${s.vi} m·s⁻¹ and accelerates uniformly at ${s.a} m·s⁻² for ${s.dt} s. Calculate its displacement during this interval in metres.`,
        expectedNumber: s.dx,
        correctAnswerDisplay: `${s.dx} m`,
        visualSimPreset: { vi: s.vi, a: s.a, dt: s.dt, label: 'Displacement under constant acceleration' },
        workedSolution: {
          encouragement: 'Let us apply Δx = v_iΔt + ½a(Δt)² carefully.',
          step1Understand: 'Calculate the displacement covered while accelerating uniformly.',
          step2Known: [`v_i = ${s.vi} m·s⁻¹`, `a = ${s.a} m·s⁻²`, `Δt = ${s.dt} s`],
          step3Unknown: 'Displacement (Δx) in m',
          step4Formula: 'Δx = v_iΔt + ½a(Δt)²',
          step4Reason: 'Directly computes displacement when v_f is unknown.',
          step5Substitute: `Δx = (${s.vi})(${s.dt}) + ½(${s.a})(${s.dt})²`,
          step6Calculate: [`v_iΔt = ${term1} m`, `½a(Δt)² = ${term2} m`, `Δx = ${term1} + ${term2} = ${s.dx} m`],
          step7FinalAnswer: `${s.dx} m`,
          step8Mistake: 'Leaving out the ½ factor or failing to square Δt alters the second term.',
          step9ExamTip: 'Compute (Δt)² first before multiplying by ½a.',
          step10NextNote: 'Master this slot by solving the new displacement problem.',
        },
      };
    }

    case 7: {
      const sets = [
        { vi: 4, vf: 16, dx: 80, dt: 8 },
        { vi: 3, vf: 15, dx: 54, dt: 6 },
        { vi: 6, vf: 18, dx: 84, dt: 7 },
      ];
      const s = sets[vIdx % sets.length];
      return {
        ...INITIAL_CURRICULUM[6],
        id: `slot-7-v${vIdx}`,
        prompt: `An athlete accelerates uniformly from ${s.vi} m·s⁻¹ to ${s.vf} m·s⁻¹ over a straight track displacement of ${s.dx} m. Calculate the time taken in seconds.`,
        expectedNumber: s.dt,
        correctAnswerDisplay: `${s.dt} s`,
        visualSimPreset: { vi: s.vi, a: (s.vf - s.vi) / s.dt, dt: s.dt, label: 'Time from average velocity & displacement' },
        workedSolution: {
          encouragement: 'Using average velocity makes finding time super fast!',
          step1Understand: 'Determine the elapsed time during uniform acceleration over a known displacement.',
          step2Known: [`v_i = ${s.vi} m·s⁻¹`, `v_f = ${s.vf} m·s⁻¹`, `Δx = ${s.dx} m`],
          step3Unknown: 'Time interval (Δt) in s',
          step4Formula: 'Δx = ½(v_i + v_f)Δt',
          step4Reason: 'Acceleration is not given; this connects Δx, v_i, v_f, and Δt directly.',
          step5Substitute: `${s.dx} = ½(${s.vi} + ${s.vf})Δt`,
          step6Calculate: [`${s.dx} = ${0.5 * (s.vi + s.vf)}Δt`, `Δt = ${s.dt} s`],
          step7FinalAnswer: `${s.dt} s`,
          step8Mistake: 'Dividing Δx by v_f alone ignores that the athlete started slower at v_i.',
          step9ExamTip: 'When a is missing, always check Δx = ½(v_i + v_f)Δt.',
          step10NextNote: 'Try this fresh time calculation to clear the flag.',
        },
      };
    }

    case 8: {
      const sets = [
        { kmh: 72, vi: 20, decel: 4, dx: 50 },
        { kmh: 108, vi: 30, decel: 6, dx: 75 },
        { kmh: 54, vi: 15, decel: 2.5, dx: 45 },
      ];
      const s = sets[vIdx % sets.length];
      return {
        ...INITIAL_CURRICULUM[7],
        id: `slot-8-v${vIdx}`,
        prompt: `A motorist drives at ${s.kmh} km·h⁻¹ (${s.vi} m·s⁻¹) and brakes with a uniform deceleration of ${String(s.decel).replace('.', ',')} m·s⁻² until coming to rest. Calculate the braking distance in metres.`,
        expectedNumber: s.dx,
        correctAnswerDisplay: `${s.dx} m`,
        visualSimPreset: { vi: s.vi, a: -s.decel, dt: s.vi / s.decel, label: 'Braking distance to zero velocity' },
        workedSolution: {
          encouragement: 'Set v_f = 0 and give deceleration a negative sign!',
          step1Understand: 'Find the displacement required to come completely to rest.',
          step2Known: [`v_i = +${s.vi} m·s⁻¹`, `v_f = 0 m·s⁻¹`, `a = −${s.decel} m·s⁻²`],
          step3Unknown: 'Braking distance (Δx) in m',
          step4Formula: 'v_f² = v_i² + 2aΔx',
          step4Reason: 'Time is not given, and this solves directly for Δx.',
          step5Substitute: `0² = (${s.vi})² + 2(−${s.decel})Δx`,
          step6Calculate: [`0 = ${s.vi * s.vi} − ${2 * s.decel}Δx`, `${2 * s.decel}Δx = ${s.vi * s.vi}`, `Δx = ${s.dx} m`],
          step7FinalAnswer: `${s.dx} m`,
          step8Mistake: 'Forgetting to square v_i or using positive acceleration gives wrong or negative stopping distances.',
          step9ExamTip: 'Doubling speed quadruples braking distance because Δx ∝ v_i²!',
          step10NextNote: 'Solve this braking scenario independently.',
        },
      };
    }

    case 9: {
      const sets = [
        {
          tEnd: 10,
          points: [{ t: 0, value: 0 }, { t: 3, value: 18 }, { t: 6, value: 18 }, { t: 10, value: -6 }],
          interval: [6, 10] as [number, number],
          x1: 18,
          x2: -6,
          vel: -6,
        },
        {
          tEnd: 12,
          points: [{ t: 0, value: 0 }, { t: 5, value: 30 }, { t: 8, value: 30 }, { t: 12, value: 10 }],
          interval: [8, 12] as [number, number],
          x1: 30,
          x2: 10,
          vel: -5,
        },
        {
          tEnd: 12,
          points: [{ t: 0, value: 0 }, { t: 4, value: 20 }, { t: 7, value: 20 }, { t: 12, value: -15 }],
          interval: [7, 12] as [number, number],
          x1: 20,
          x2: -15,
          vel: -7,
        },
      ];
      const s = sets[vIdx % sets.length];
      return {
        ...INITIAL_CURRICULUM[8],
        id: `slot-9-v${vIdx}`,
        prompt: `From the position-time (x–t) graph below, calculate the velocity during the interval t = ${s.interval[0]} s to t = ${s.interval[1]} s in m·s⁻¹ (include negative sign if applicable).`,
        expectedNumber: s.vel,
        correctAnswerDisplay: `${s.vel} m·s⁻¹`,
        graphSpec: {
          kind: 'position-time',
          title: 'Position-Time (x–t) Graph: Motion Variant',
          xLabel: 'Time Δt (s)',
          yLabel: 'Position x (m)',
          yUnit: 'm',
          highlightInterval: s.interval,
          points: s.points,
        },
        workedSolution: {
          encouragement: 'Read both endpoints of the highlighted line carefully!',
          step1Understand: `Find the velocity from the slope between t = ${s.interval[0]} s and t = ${s.interval[1]} s.`,
          step2Known: [`At t₁ = ${s.interval[0]} s, x₁ = ${s.x1} m`, `At t₂ = ${s.interval[1]} s, x₂ = ${s.x2} m`],
          step3Unknown: 'Velocity (v) in m·s⁻¹',
          step4Formula: 'v = (x₂ − x₁) ÷ (t₂ − t₁)',
          step4Reason: 'Gradient of an x–t graph equals velocity.',
          step5Substitute: `v = (${s.x2} − ${s.x1}) ÷ (${s.interval[1]} − ${s.interval[0]})`,
          step6Calculate: [`Δx = ${s.x2 - s.x1} m`, `Δt = ${s.interval[1] - s.interval[0]} s`, `v = ${s.vel} m·s⁻¹`],
          step7FinalAnswer: `${s.vel} m·s⁻¹`,
          step8Mistake: 'Leaving out the minus sign or dividing only x₂ by Δt misses the change in position.',
          step9ExamTip: 'Downward slope on an x–t graph always means negative velocity.',
          step10NextNote: 'Try reading this new graph gradient.',
        },
      };
    }

    case 10:
    default: {
      const sets = [
        {
          points: [{ t: 0, value: 0 }, { t: 5, value: 20 }, { t: 11, value: 20 }, { t: 15, value: 0 }],
          tEnd: 15,
          a1: 50,
          a2: 120,
          a3: 40,
          total: 210,
        },
        {
          points: [{ t: 0, value: 0 }, { t: 3, value: 12 }, { t: 8, value: 12 }, { t: 12, value: 0 }],
          tEnd: 12,
          a1: 18,
          a2: 60,
          a3: 24,
          total: 102,
        },
        {
          points: [{ t: 0, value: 0 }, { t: 4, value: 18 }, { t: 9, value: 18 }, { t: 15, value: 0 }],
          tEnd: 15,
          a1: 36,
          a2: 90,
          a3: 54,
          total: 180,
        },
      ];
      const s = sets[vIdx % sets.length];
      const vPeak = s.points[1].value;
      const t1 = s.points[1].t;
      const t2 = s.points[2].t;
      const t3 = s.points[3].t;
      return {
        ...INITIAL_CURRICULUM[9],
        id: `slot-10-v${vIdx}`,
        prompt: `From the velocity-time (v–t) graph below, calculate the total displacement of the vehicle over the full ${s.tEnd} s journey in metres.`,
        expectedNumber: s.total,
        correctAnswerDisplay: `${s.total} m`,
        graphSpec: {
          kind: 'velocity-time',
          title: 'Velocity-Time (v–t) Graph: Motion Variant',
          xLabel: 'Time Δt (s)',
          yLabel: 'Velocity v (m·s⁻¹)',
          yUnit: 'm·s⁻¹',
          highlightInterval: [0, t3],
          points: s.points,
        },
        workedSolution: {
          encouragement: 'Split the area under the v–t graph into triangles and a rectangle!',
          step1Understand: `Compute the total area between the v–t graph and the time axis from 0 s to ${s.tEnd} s.`,
          step2Known: [
            `0 to ${t1} s: triangle (base ${t1} s, height ${vPeak} m·s⁻¹)`,
            `${t1} to ${t2} s: rectangle (width ${t2 - t1} s, height ${vPeak} m·s⁻¹)`,
            `${t2} to ${t3} s: triangle (base ${t3 - t2} s, height ${vPeak} m·s⁻¹)`,
          ],
          step3Unknown: 'Total displacement (Δx) in m',
          step4Formula: 'Δx = Area₁ + Area₂ + Area₃',
          step4Reason: 'Area under a velocity-time graph equals displacement.',
          step5Substitute: `Δx = ½(${t1})(${vPeak}) + (${t2 - t1})(${vPeak}) + ½(${t3 - t2})(${vPeak})`,
          step6Calculate: [`Area₁ = ${s.a1} m`, `Area₂ = ${s.a2} m`, `Area₃ = ${s.a3} m`, `Total = ${s.total} m`],
          step7FinalAnswer: `${s.total} m`,
          step8Mistake: 'Multiplying total time by peak velocity overestimates displacement by ignoring the acceleration and braking triangles.',
          step9ExamTip: 'Always show each geometric shape’s area separately for full IEB method marks.',
          step10NextNote: 'Solve this new v–t graph area problem to achieve mastery!',
        },
      };
    }
  }
}
