/** All site copy and facts live here. Every claim traces to the résumé or a public repository. */

export const person = {
  name: 'Akash Kishore',
  email: 'dsce.akashkishore@gmail.com',
  city: 'Bangalore, India',
  links: [
    { label: 'GitHub', href: 'https://github.com/Akash-Kishore' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/akashkishore/' },
    { label: 'Q-Quest', href: 'https://project-q-quest.vercel.app/' },
    { label: 'Blog', href: 'https://beyond-the-bit.hashnode.dev/' },
  ],
};

export const areas = ['Quantum', 'Machine learning', 'Web'] as const;
export type Area = (typeof areas)[number];

export type Project = {
  slug: string;
  title: string;
  short: string;
  kind: string;
  when: string;
  /** The brief version. Everything below it sits behind "Read more". */
  summary: string;
  question: string;
  built: string[];
  stack: { group: string; items: string }[];
  figures: { value: string; label: string }[];
  finding: string;
  limits: string;
  /** Used by the filter on the home page. */
  areas: Area[];
  /** Word for word what the résumé says. Shown on the résumé page. */
  cv: { part: 'Research projects' | 'Software and machine learning projects'; points: string[]; tools: string };
  /** The few tools shown on the card. The full list is in `stack`. */
  chips: string[];
  repo: string;
  /** One more place to look, such as a live site. */
  extra?: { label: string; href: string };
  chart?: {
    title: string;
    note: string;
    unit: string;
    max: number;
    bars: { label: string; value: number; group?: string; tone: 'ion' | 'rose' | 'apricot' }[];
  };
};

export const projects: Project[] = [
  {
    slug: 'weather-hazards',
    title: 'Quantum Machine Learning for Weather Hazards',
    short: 'Weather hazards',
    kind: 'Literature review and river-flood benchmark, unpublished manuscript',
    when: 'December 2026 to now',
    summary:
      'Can a quantum model warn of a flood sooner than an ordinary one? I reviewed a decade of papers, then tested the idea on a real river in Iowa.',
    question:
      'Papers keep promising that quantum models will improve weather forecasting, but the classical model they are compared with is often weak. I wanted a fair contest on a real flood.',
    built: [
      'A forecaster that reads the last 72 hours of river levels at Fort Dodge, Iowa, and gives the chance of a minor flood in the next 24.',
      'Three rivals on the same data: a hybrid model with a simulated four-qubit circuit, a Fourier model of matching size, and gradient-boosted trees.',
      'A strict timeline, so no model sees the future: trained on 2008 to 2017, tuned and calibrated on 2018 to 2020, tested on 2021 to 2025.',
      'Stress tests with delayed, missing, noisy and biased sensor readings, and a check that recalculates the headline scores from saved forecasts.',
    ],
    stack: [
      { group: 'Language', items: 'Python 3.13' },
      { group: 'Models', items: 'Simulated four-qubit circuit, Fourier features, gradient-boosted trees, logistic regression' },
      { group: 'Libraries', items: 'PyTorch, scikit-learn, NumPy, pandas, SciPy' },
      { group: 'Data', items: 'USGS river gauge records, National Weather Service flood stages' },
      { group: 'Reporting', items: 'Matplotlib, LaTeX' },
    ],
    figures: [
      { value: '39,955', label: 'hourly forecasts in the test period' },
      { value: '16.75 h', label: 'early warning from boosted trees in the June 2024 flood' },
      { value: '11.75 h', label: 'early warning from the hybrid quantum model' },
    ],
    chart: {
      title: 'Forecast error',
      note: 'Brier score × 1000. Shorter is better.',
      unit: '',
      max: 2.73,
      bars: [
        { label: 'Boosted trees', value: 1.27, tone: 'ion' },
        { label: 'Fourier model', value: 2.48, tone: 'apricot' },
        { label: 'Hybrid quantum', value: 2.73, tone: 'rose' },
      ],
    },
    finding:
      'Boosted trees had the lowest error, the earliest warning and fewer false alarms. The quantum model and its Fourier match were too close to separate, so this setup showed no quantum advantage.',
    limits: 'It covers one river gauge, the circuit ran on a simulator, and the replay uses archived readings, not a live feed.',
    areas: ['Quantum', 'Machine learning'],
    chips: ['Python', 'PyTorch', 'scikit-learn', 'pandas', 'SciPy'],
    cv: {
      part: 'Research projects',
      points: [
        'Built a retrospective 24-hour flood-stage forecasting benchmark on USGS river-gauge data from Fort Dodge, Iowa, comparing gradient-boosted trees with ensembles that add a simulated four-qubit circuit or a matched Fourier model.',
        'Trained on 2008–2017 and tested on 39,955 hourly forecasts from 2021–2025; stress-tested the models with delayed, missing, noisy and biased sensor readings.',
        'Found no quantum advantage in this setup: boosted trees had the lowest forecast error (Brier score 0.00127, against 0.00273 for the quantum hybrid).',
      ],
      tools: 'Python, PyTorch, scikit-learn, NumPy, pandas, SciPy, LaTeX',
    },
    repo: 'https://github.com/Akash-Kishore/QML-Weather-Review',
  },
  {
    slug: 'qubit-tracking',
    title: 'Quantum Resonator Control',
    short: 'Qubit tracking',
    kind: 'Simulation study of qubit frequency tracking, unpublished',
    when: 'March to December 2026',
    summary:
      'A qubit’s frequency never sits still. I built a simulator to find out which controller follows it best, and learned that how you measure matters more.',
    question:
      'A quantum computer only works while its control signal matches the qubit, and the qubit keeps drifting. Which controller stays locked on longest, and does the answer depend on how you measure?',
    built: [
      'A simulated qubit with different kinds of drift, noise and readout error.',
      'Three controllers: a Bayesian tracker, classic PID control, and PPO, a reinforcement learning method that learns by trial and error.',
      'Two ways of probing the qubit: one centred measurement, or two taken either side of the expected frequency.',
      'An equal budget of measurements per step for every controller, with ten trained models per setup and 10,000 bootstrap draws behind each interval.',
    ],
    stack: [
      { group: 'Language', items: 'Python' },
      { group: 'Controllers', items: 'Bayesian estimation, PPO reinforcement learning, PID' },
      { group: 'Libraries', items: 'PyTorch, Stable-Baselines3, Gymnasium, NumPy, SciPy' },
      { group: 'Methods', items: 'Qubit physics simulation, preregistered comparison, bootstrap intervals' },
    ],
    figures: [
      { value: '279,400', label: 'simulated episodes in the sealed archive' },
      { value: '20+ points', label: 'more time locked on, for both controllers, with the two-sided probe' },
      { value: '81.2%', label: 'best score, from the Bayesian tracker' },
    ],
    chart: {
      title: 'Time spent locked on to the qubit',
      note: 'Percent of steps within 1 kHz, averaged over 34 test conditions. Longer is better.',
      unit: '%',
      max: 100,
      bars: [
        { group: 'Centred probe', label: 'PPO', value: 56.6, tone: 'rose' },
        { group: 'Centred probe', label: 'Bayesian', value: 51.5, tone: 'ion' },
        { group: 'Two-sided probe', label: 'PPO', value: 77.2, tone: 'rose' },
        { group: 'Two-sided probe', label: 'Bayesian', value: 81.2, tone: 'ion' },
      ],
    },
    finding:
      'The measurement mattered more than the controller. Two-sided probing lifted both, and it changed the winner from PPO to the Bayesian tracker.',
    limits: 'Everything is simulated. These scores come from a later analysis at one tolerance, and the ranking shifts with the tolerance you choose.',
    areas: ['Quantum', 'Machine learning'],
    chips: ['Python', 'PyTorch', 'Stable-Baselines3', 'Gymnasium', 'SciPy'],
    cv: {
      part: 'Research projects',
      points: [
        'Built a simulator with frequency drift, measurement noise and readout error to compare Bayesian, PID and PPO reinforcement-learning controllers using equal simulated shots per control step.',
        'Found that two-sided probing increased mean time within 1 kHz of the qubit frequency from 56.6% to 77.2% for PPO and from 51.5% to 81.2% for the Bayesian tracker, averaged over 34 test conditions.',
      ],
      tools: 'Python, NumPy, SciPy, PyTorch, Stable-Baselines3 (PPO), Gymnasium',
    },
    repo: 'https://github.com/Akash-Kishore/Quantum_Resonator_Control',
  },
  {
    slug: 'traffic-signs',
    title: 'HQCNN Traffic-Sign Classification',
    short: 'Traffic signs',
    kind: 'Quantum-inspired computer vision prototype',
    when: 'January 2026 to now',
    summary:
      'Quantum computers can only take in a few numbers at a time. I tested how far you can squeeze a photo of a road sign before a model stops recognising it.',
    question:
      'If an image is reduced to a handful of numbers, small enough for a quantum circuit, can a model still tell 43 traffic signs apart?',
    built: [
      'An image pipeline that uses ResNet18 to read photos from the German Traffic Sign Recognition Benchmark.',
      'A bridge that compresses each image to four or eight numbers, followed by a trainable layer modelled on a quantum circuit.',
      'A comparison with plain ResNet18 on noise, speckle, shifts and rotation, plus speed and consistency.',
      'A second prototype that studies how much useful information survives the squeeze.',
    ],
    stack: [
      { group: 'Language', items: 'Python, Jupyter' },
      { group: 'Models', items: 'ResNet18 (pretrained), eight-number bridge, trainable trigonometric layer' },
      { group: 'Libraries', items: 'PyTorch, Torchvision, scikit-learn, OpenCV, pandas' },
      { group: 'Exploring', items: 'PennyLane, for a real quantum circuit' },
      { group: 'Data', items: 'German Traffic Sign Recognition Benchmark, 43 classes' },
    ],
    figures: [
      { value: '43', label: 'kinds of traffic sign' },
      { value: '8 numbers', label: 'to describe a whole image' },
      { value: '99.97%', label: 'best accuracy on 5,882 validation images, level with plain ResNet18' },
    ],
    chart: {
      title: 'How far can you squeeze an image?',
      note: 'Best validation accuracy in the saved training runs. Longer is better.',
      unit: '%',
      max: 100,
      bars: [
        { label: '4 numbers', value: 57.86, tone: 'rose' },
        { label: '8 numbers', value: 95.5, tone: 'apricot' },
        { label: '8, fine-tuned', value: 99.97, tone: 'ion' },
      ],
    },
    finding:
      'Eight numbers were enough, and four were not. Overall the quantum-inspired model didn’t outperform plain ResNet18. It coped better with rotated signs and worse with speckled ones.',
    limits:
      'The layer is classical maths modelled on a quantum circuit, not a real one. These are validation scores, and neither model carried over to a set of Chinese signs.',
    areas: ['Quantum', 'Machine learning'],
    chips: ['Python', 'PyTorch', 'Torchvision', 'OpenCV', 'scikit-learn'],
    cv: {
      part: 'Research projects',
      points: [
        'Developed a 43-class traffic-sign classifier on the GTSRB dataset that compresses ResNet18 features to eight values, followed by a trainable trigonometric layer inspired by quantum rotation gates (simulated classically).',
        'Matched, but did not outperform, the ResNet18 baseline: both reached a best accuracy of 99.97% on a 5,882-image validation split.',
      ],
      tools: 'Python, PyTorch, Torchvision, OpenCV, scikit-learn',
    },
    repo: 'https://github.com/Akash-Kishore/HQCNN_Autonomous_Vehicle',
    extra: { label: 'See the second prototype', href: 'https://github.com/Akash-Kishore/HQCNN_Prototype_2' },
  },
  {
    slug: 'q-quest',
    title: 'Quantum Circuit Learning Platform',
    short: 'Q-Quest',
    kind: 'Live web application',
    when: 'April to December 2026',
    summary: 'A website where anyone can build a quantum circuit, watch what it does and take the code away. Nothing to install.',
    question:
      'I learned quantum computing by jumping between circuit diagrams, maths and Qiskit. I wanted one page that connects all three, without asking anyone to set up Python first.',
    built: [
      'A state-vector simulator written from scratch in TypeScript, so every circuit runs inside the browser.',
      'A circuit composer with 26 quantum gates plus measurement and barrier operations, sample circuits, a guided tour and saved drafts.',
      'Live views of each qubit: its Bloch vector, its probabilities, and the matrix behind every gate.',
      'One-click export to Qiskit, OpenQASM 3, JSON and PNG, bundled as a ZIP.',
      'A reading page that pulls in new posts from my blog, Beyond the Bit.',
    ],
    stack: [
      { group: 'Application', items: 'Next.js 16 (App Router), React 19, TypeScript' },
      { group: 'Simulator', items: 'Custom state-vector engine in TypeScript' },
      { group: '3D and motion', items: 'Three.js, GSAP, Framer Motion, Lenis' },
      { group: 'Styling', items: 'Tailwind CSS, CSS Modules' },
      { group: 'Quality and hosting', items: 'Node.js test runner, oxlint, Vercel' },
    ],
    figures: [
      { value: '5 qubits', label: 'and up to 40 operations in one circuit' },
      { value: '4 formats', label: 'to export: Qiskit, OpenQASM 3, JSON and PNG' },
      { value: '0 installs', label: 'needed to run your first circuit' },
    ],
    finding: 'It’s live and free to use. You can build a circuit, sample its measurements and carry on in Qiskit with the exported code.',
    limits: 'It’s a teaching tool. It simulates ideal qubits, without noise, and doesn’t connect to a quantum processor.',
    areas: ['Quantum', 'Web'],
    chips: ['Next.js', 'React', 'TypeScript', 'Three.js', 'Tailwind CSS'],
    cv: {
      part: 'Software and machine learning projects',
      points: [
        'Built and deployed a browser-based circuit composer with 26 quantum gates plus measurement and barrier operations, supporting circuits of up to 5 qubits and 40 operations.',
        'Wrote a custom state-vector simulator in TypeScript, with measurement sampling, Bloch-vector views and export to Qiskit, OpenQASM 3, JSON and PNG.',
      ],
      tools: 'Next.js, React, TypeScript, Tailwind CSS, Three.js, GSAP, Vercel',
    },
    repo: 'https://github.com/Akash-Kishore/Q-Quest',
    extra: { label: 'Visit the live site', href: 'https://project-q-quest.vercel.app/' },
  },
  {
    slug: 'home-energy',
    title: 'AI Smart Home Energy Optimizer',
    short: 'Home energy',
    kind: 'Household energy prediction prototype',
    when: 'November 2025 to January 2026',
    summary: 'A model that estimates how much power a home is using, then suggests in plain language how to bring it down.',
    question:
      'A smart meter tells you what you’ve already used. I wanted something that could estimate the load from what’s happening in the house, and say what to do about it.',
    built: [
      'One dataset of over 231,000 rows, combined from UCI, IITB and iAWE household electricity data.',
      'A conditional variational autoencoder that generates extra training examples.',
      'LightGBM and XGBoost models, tuned separately and blended into one prediction.',
      'A Flask API that returns the prediction with an energy-saving tip from Gemini, based on the time of day, the weather and who’s home.',
    ],
    stack: [
      { group: 'Language', items: 'Python, Jupyter' },
      { group: 'Models', items: 'LightGBM, XGBoost, conditional VAE in TensorFlow' },
      { group: 'Libraries', items: 'scikit-learn, pandas, NumPy' },
      { group: 'Service', items: 'Flask, Gemini API, OpenWeather' },
      { group: 'Data', items: 'UCI, IITB and iAWE household electricity records' },
    ],
    figures: [
      { value: '231,000+', label: 'rows in the combined dataset' },
      { value: '0.998', label: 'R² on held-out rows, where 1 is perfect' },
      { value: '2 models', label: 'blended into one prediction' },
    ],
    finding: 'The blended model tracked household power closely, and the API turns each prediction into a tip someone can act on.',
    limits:
      'The test rows were picked at random, not from a later period, so the score is probably optimistic. I haven’t measured whether the tips save energy in a real home.',
    areas: ['Machine learning'],
    chips: ['Python', 'LightGBM', 'XGBoost', 'TensorFlow', 'Flask'],
    cv: {
      part: 'Software and machine learning projects',
      points: [
        'Combined UCI, IITB and iAWE household electricity data into a dataset of over 231,000 rows, and trained a weighted LightGBM and XGBoost ensemble to estimate household power use.',
        'Used a conditional variational autoencoder to generate additional synthetic training samples.',
        'Built a Flask API that returns predictions with Gemini-generated energy-saving tips based on time of day, weather and occupancy.',
      ],
      tools: 'Python, LightGBM, XGBoost, TensorFlow, scikit-learn, Flask, Gemini API',
    },
    repo: 'https://github.com/Akash-Kishore/AI-SmartHome-Energy-Optimizer',
  },
];

/** The research, as questions with short answers. Each one links to its project. */
export const research = [
  { slug: 'weather-hazards', ask: 'Can a quantum model warn of a flood sooner?', answer: 'Not in this test. Boosted trees gave 16.75 hours of warning and the hybrid quantum model gave 11.75.', state: 'Unpublished manuscript' },
  { slug: 'qubit-tracking', ask: 'Which controller keeps a drifting qubit in tune?', answer: 'It depends how you measure. A two-sided probe lifted both leading controllers and changed the winner.', state: 'Simulation study, unpublished' },
  { slug: 'traffic-signs', ask: 'How few numbers can describe a traffic sign?', answer: 'Eight are enough to tell 43 signs apart. Four are not.', state: 'Research prototype' },
];

export const experiments = [
  { title: 'Quantum search for chip design', text: 'Grover search and QAOA on small placement and fault-finding problems.', href: 'https://github.com/Akash-Kishore/Quantum_VLSI' },
  { title: 'Webcam to Arduino', text: 'Draw in the air, switch an LED with a finger, stop a car on red.', href: 'https://github.com/Akash-Kishore/EdgeAI-Arduino-Vision-Robotics' },
  { title: 'ESP32 and IoT', text: 'From a blinking LED to a lamp that adjusts itself to the room.', href: 'https://github.com/Akash-Kishore/Introduction-to-ESP32-IOT' },
  { title: 'Quantum keys and AES', text: 'First Qiskit circuits next to classical file encryption.', href: 'https://github.com/Akash-Kishore/QKey-AES-Bridge' },
];

export const achievements = [
  {
    rank: '47th', of: 'of 549', title: 'Yale Peaked Hackathon 2026', by: 'Yale University', when: 'April 2026',
    text: 'Competed individually against registered participants worldwide in a 24-hour quantum computing challenge.',
  },
  {
    rank: '2nd', of: 'place', title: 'Dev-Run, LUMOS 2025', by: 'Vertex, DSCE', when: 'April 2025',
    text: 'Developed an AI-based energy optimisation model using LightGBM and XGBoost.',
  },
] as const;

export const skills = [
  { group: 'Quantum computing', items: ['Qiskit', 'PennyLane', 'OpenQASM 3', 'Hybrid quantum-classical models', 'State-vector simulation'] },
  { group: 'Machine learning', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'LightGBM', 'XGBoost', 'Deep learning', 'Reinforcement learning'] },
  { group: 'Programming and data', items: ['Python', 'TypeScript', 'NumPy', 'pandas', 'SciPy', 'Matplotlib'] },
  // `cvOnly` keeps a group off the home page. It still shows on the résumé page.
  { group: 'Web development', items: ['Next.js', 'React', 'Three.js', 'GSAP', 'Tailwind CSS', 'Flask'], cvOnly: true },
  { group: 'Hardware and vision', items: ['Arduino', 'ESP32', 'OpenCV'] },
  { group: 'Soft skills', items: ['Problem-solving', 'Leadership', 'Public speaking'] },
  { group: 'Languages', items: ['English', 'Hindi', 'Kannada'], note: 'Professional working proficiency' },
];

export const education = [
  { place: 'Dayananda Sagar College of Engineering', what: 'B.E., Electronics and Telecommunication Engineering', when: '2024 to 2028', score: 'CGPA 9.25' },
  { place: 'ICS Mahesh PU', what: 'Class 12 (PUC)', when: '2022 to 2024', score: '93.5%' },
  { place: 'Carmel High School', what: 'Class 10 (ICSE)', when: '2010 to 2022', score: '92.8%' },
];

export const roles = [
  { place: 'IBM Quantum', what: 'Qiskit Advocate', when: 'May 2026 to now', text: 'Share knowledge and educational resources with the global quantum computing community.' },
  { place: 'Vertex, DSCE', what: 'Technical team member', when: 'April 2025 to November 2026', text: 'Worked on projects, hackathons and workshops.' },
];

export const extras = [
  { place: 'PsychMic, DSCE', what: 'Emcee', when: 'October 2024 to November 2026', text: 'Hosted major college fests and the large-scale Sagar Hospitals’ Walkathon.' },
  { place: 'U&I Trust', what: 'Volunteer teacher', when: 'September 2025 to May 2026', text: 'Taught English to children from underserved backgrounds.' },
];

/** `url` opens the issuer's own page, which shows the certificate and the name on it. */
export const certificates: { title: string; by: string; when: string; url: string }[] = [
  { title: 'Control System Analysis Techniques', by: 'MathWorks', when: 'November 2026', url: 'https://matlabacademy.mathworks.com/progress/share/certificate.html?id=98ddbe6f-a089-46fc-bbdf-d8728e4574d4&' },
  { title: 'Spectral Analysis Techniques', by: 'MathWorks', when: 'October 2026', url: 'https://matlabacademy.mathworks.com/progress/share/certificate.html?id=06762e7c-ecac-4907-ad0d-cb11346aa387&' },
  { title: 'Quantum Computing in Python using Qiskit', by: 'Udemy', when: 'May 2026', url: 'https://ude.my/UC-4b9d0bbb-9c3a-4b9a-8a26-1b4bc1c47797' },
  { title: 'AI Literacy', by: 'IBM SkillsBuild', when: 'February 2026', url: 'https://www.credly.com/badges/70b29cf3-f1ba-4c50-ae70-65c85eec4105/public_url' },
  { title: 'Basics of Quantum Information', by: 'IBM', when: 'December 2025', url: 'https://www.credly.com/badges/6523e140-e4cd-4284-ade8-afaaef1ff5cf/public_url' },
  { title: 'Introduction to Artificial Intelligence', by: 'Simplilearn', when: 'November 2024', url: 'https://simpli-web.app.link/e/f59qsdIX48b' },
];

/** Your public Credly profile. The button stays hidden until this has a link. */
export const credly: string = '';

/** The résumé people download. Replace the file in `public` to update it. */
export const resumeFile = '/Akash_Kishore_Resume.pdf';
