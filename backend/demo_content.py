"""Built-in sample lessons and one complete course, used when live AI is off.

Every item follows backend.schemas.Lesson / Outline so demo and live mode share one interface.
"""

import re


def q_mcq(prompt, choices, answer, explanation, hint=""):
    return {"kind": "mcq", "prompt": prompt, "choices": choices, "answer": answer, "explanation": explanation, "hint": hint}


def q_tf(prompt, answer, explanation, hint=""):
    return {"kind": "true_false", "prompt": prompt, "choices": ["True", "False"], "answer": "True" if answer else "False", "explanation": explanation, "hint": hint}


def q_fill(prompt, answer, explanation, hint=""):
    return {"kind": "fill_blank", "prompt": prompt, "choices": [], "answer": answer, "explanation": explanation, "hint": hint}


def q_order(prompt, ordered, explanation, hint=""):
    return {"kind": "order", "prompt": prompt, "choices": ordered, "answer": "", "explanation": explanation, "hint": hint}


SOLAR_SYSTEM = {
    "title": "The Solar System",
    "emoji": "🪐",
    "hook": "Right now you are riding a giant rock that zooms around a star at about 30 kilometres every second. That rock is Earth, and it has a whole family.",
    "sections": [
        {"heading": "A family around a star", "body": "The Solar System is the Sun and everything that travels around it: eight planets, their moons, and lots of smaller rocks and ice. The Sun sits in the middle because it is so heavy that its gravity pulls everything else into circles around it.", "highlight": "the Sun and everything that travels around it"},
        {"heading": "Rocky planets and giant planets", "body": "The four planets closest to the Sun — Mercury, Venus, Earth and Mars — are small and rocky. The four far-away planets — Jupiter, Saturn, Uranus and Neptune — are huge balls of gas and ice. Jupiter is so big that all the other planets could fit inside it.", "highlight": "small and rocky"},
        {"heading": "Why planets keep going round", "body": "Planets are always moving forward, and the Sun's gravity is always pulling them in. Those two together make a path called an orbit. Earth takes one year to finish one orbit.", "highlight": "an orbit"},
    ],
    "analogy": "Imagine swinging a ball on a string around your head. Your hand is the Sun, the string is gravity, and the ball is a planet. If the string snapped, the ball would fly away in a straight line.",
    "example": {"title": "Order of the planets", "steps": [
        "Start at the Sun.",
        "Rocky planets: Mercury, Venus, Earth, Mars.",
        "Then the asteroid belt — a ring of space rocks.",
        "Giant planets: Jupiter, Saturn, Uranus, Neptune.",
        "Memory trick: My Very Easy Method Just Speeds Up Naming.",
    ]},
    "diagram": {"title": "From the Sun outward", "kind": "flow", "nodes": [
        {"id": "sun", "label": "Sun", "detail": "A star. It gives light and heat to every planet."},
        {"id": "rocky", "label": "Rocky planets", "detail": "Mercury, Venus, Earth and Mars have solid ground."},
        {"id": "belt", "label": "Asteroid belt", "detail": "Millions of rocks between Mars and Jupiter."},
        {"id": "giants", "label": "Giant planets", "detail": "Jupiter, Saturn, Uranus and Neptune are made mostly of gas and ice."},
        {"id": "edge", "label": "Icy edge", "detail": "Far past Neptune are icy worlds like Pluto, a dwarf planet."},
    ], "edges": [
        {"source": "sun", "target": "rocky", "label": "closest"},
        {"source": "rocky", "target": "belt", "label": ""},
        {"source": "belt", "target": "giants", "label": ""},
        {"source": "giants", "target": "edge", "label": "farthest"},
    ]},
    "mindmap": {"center": "Solar System", "branches": [
        {"label": "The Sun", "children": ["A star", "Gives light and heat", "Strong gravity"]},
        {"label": "Rocky planets", "children": ["Mercury", "Venus", "Earth", "Mars"]},
        {"label": "Giant planets", "children": ["Jupiter", "Saturn", "Uranus", "Neptune"]},
        {"label": "Smaller things", "children": ["Moons", "Asteroids", "Comets", "Dwarf planets"]},
        {"label": "Motion", "children": ["Orbit", "Year", "Gravity"]},
    ]},
    "flashcards": [
        {"front": "Orbit", "back": "The curved path an object takes around a star or planet."},
        {"front": "Gravity", "back": "The pull that heavy objects have on other objects."},
        {"front": "Planet", "back": "A large round object that orbits a star and has cleared its path."},
        {"front": "Moon", "back": "A natural object that orbits a planet."},
    ],
    "quiz": [
        q_mcq("What is at the centre of our Solar System?", ["The Earth", "The Moon", "The Sun", "Jupiter"], "The Sun", "The Sun is the heaviest object, so everything orbits around it.", "Think about what gives us daylight."),
        q_tf("Jupiter is a small rocky planet.", False, "Jupiter is the biggest planet and is made mostly of gas.", "Is it near or far from the Sun?"),
        q_fill("The path a planet takes around the Sun is called an ___.", "orbit", "An orbit is the curved path made by moving forward while gravity pulls inward."),
        q_order("Put these in order, starting closest to the Sun.", ["Mercury", "Earth", "Mars", "Jupiter"], "Mercury is closest, then Venus and Earth, then Mars, then the asteroid belt and Jupiter.", "Use the memory trick: My Very Easy Method..."),
        q_mcq("How long does Earth take to go once around the Sun?", ["One day", "One month", "One year", "Ten years"], "One year", "One trip around the Sun is what we call a year. One spin on its own axis is a day."),
    ],
    "next_topics": ["Why the Moon changes shape", "How stars are born", "Day and night"],
    "fun_fact": "A day on Venus is longer than its year — it spins so slowly that it orbits the Sun before turning around once.",
}

PHOTOSYNTHESIS = {
    "title": "Photosynthesis",
    "emoji": "🌱",
    "hook": "Every breath you take contains oxygen that a plant made from sunlight. Here is how a leaf turns light into food.",
    "sections": [
        {"heading": "What it is", "body": "Photosynthesis is the process plants use to turn light energy into chemical energy stored in sugar. It happens mostly in the leaves, inside tiny green structures called chloroplasts.", "highlight": "turn light energy into chemical energy"},
        {"heading": "Ingredients and products", "body": "A plant takes in carbon dioxide from the air through small pores and water from the soil through its roots. Using light, it combines them into glucose and releases oxygen as a by-product.", "highlight": "glucose and releases oxygen"},
        {"heading": "Two stages", "body": "In the light-dependent reactions, chlorophyll absorbs light and splits water, producing oxygen and energy carriers (ATP and NADPH). In the Calvin cycle, those carriers power the fixing of carbon dioxide into sugar.", "highlight": "Calvin cycle"},
    ],
    "analogy": "A leaf is a solar-powered kitchen. Sunlight is the electricity, chloroplasts are the stoves, water and carbon dioxide are the ingredients, sugar is the meal, and oxygen is the steam that drifts out the window.",
    "example": {"title": "The balanced equation", "steps": [
        "Inputs: 6 CO₂ + 6 H₂O + light energy.",
        "Light reactions split water and release O₂.",
        "The Calvin cycle builds carbon into glucose.",
        "Output: C₆H₁₂O₆ + 6 O₂.",
    ]},
    "diagram": {"title": "Inside the leaf", "kind": "flow", "nodes": [
        {"id": "in", "label": "Light, water, CO₂", "detail": "Light from the Sun, water from roots, carbon dioxide from air."},
        {"id": "light", "label": "Light reactions", "detail": "In the thylakoid membranes. Water is split; oxygen is released."},
        {"id": "carriers", "label": "ATP + NADPH", "detail": "Short-term energy carriers made by the light reactions."},
        {"id": "calvin", "label": "Calvin cycle", "detail": "In the stroma. Uses ATP and NADPH to fix CO₂ into sugar."},
        {"id": "out", "label": "Glucose + O₂", "detail": "Sugar feeds the plant; oxygen leaves through the stomata."},
    ], "edges": [
        {"source": "in", "target": "light", "label": "absorbed"},
        {"source": "light", "target": "carriers", "label": "makes"},
        {"source": "carriers", "target": "calvin", "label": "powers"},
        {"source": "calvin", "target": "out", "label": "produces"},
    ]},
    "mindmap": {"center": "Photosynthesis", "branches": [
        {"label": "Inputs", "children": ["Sunlight", "Water", "Carbon dioxide"]},
        {"label": "Outputs", "children": ["Glucose", "Oxygen"]},
        {"label": "Where", "children": ["Leaves", "Chloroplasts", "Chlorophyll"]},
        {"label": "Stages", "children": ["Light reactions", "Calvin cycle"]},
        {"label": "Why it matters", "children": ["Food chains", "Oxygen we breathe", "Carbon balance"]},
    ]},
    "flashcards": [
        {"front": "Chlorophyll", "back": "The green pigment that absorbs light energy."},
        {"front": "Stomata", "back": "Tiny pores on leaves that let CO₂ in and O₂ out."},
        {"front": "Glucose", "back": "The sugar plants make to store energy."},
        {"front": "Calvin cycle", "back": "The stage that fixes carbon dioxide into sugar."},
    ],
    "quiz": [
        q_mcq("Which gas do plants release during photosynthesis?", ["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"], "Oxygen", "Oxygen comes from splitting water in the light reactions."),
        q_fill("The green pigment that captures light is called ___.", "chlorophyll", "Chlorophyll absorbs mostly red and blue light and reflects green."),
        q_tf("The Calvin cycle needs energy carriers made by the light reactions.", True, "ATP and NADPH from the light reactions power the Calvin cycle."),
        q_order("Arrange the steps of photosynthesis.", ["Light is absorbed", "Water is split", "ATP and NADPH are made", "CO₂ is fixed into sugar"], "Light energy drives water splitting, which makes carriers that build sugar."),
        q_mcq("Where in the cell does photosynthesis happen?", ["Mitochondria", "Nucleus", "Chloroplast", "Ribosome"], "Chloroplast", "Chloroplasts hold chlorophyll and the enzymes for both stages."),
    ],
    "next_topics": ["Cellular respiration", "Food chains", "The carbon cycle"],
    "fun_fact": "Ocean algae make roughly half of the oxygen produced on Earth each year.",
}

BINARY_SEARCH = {
    "title": "Binary Search",
    "emoji": "🔍",
    "hook": "Find one name in a phone book of a million entries in about 20 looks. Binary search makes that possible by throwing away half the problem at every step.",
    "sections": [
        {"heading": "The idea", "body": "Binary search finds a target in a sorted list by checking the middle element. If the target is smaller, it discards the right half; if larger, it discards the left half. It repeats on the remaining half until it finds the target or runs out of elements.", "highlight": "in a sorted list"},
        {"heading": "Why it is fast", "body": "Each comparison halves the search space, so a list of n items needs at most about log₂(n) steps. One million items take about 20 comparisons, compared with up to one million for a linear scan.", "highlight": "log₂(n)"},
        {"heading": "Common mistakes", "body": "The list must be sorted. Off-by-one errors are common: keep low and high as inclusive bounds, compute mid = low + (high - low) // 2, and move low to mid + 1 or high to mid - 1 so the loop always shrinks.", "highlight": "The list must be sorted"},
    ],
    "analogy": "It is like the number-guessing game where your friend only says 'higher' or 'lower'. The smartest first guess is always the middle, because whatever the answer, you rule out half the numbers.",
    "example": {"title": "Find 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]", "steps": [
        "low = 0, high = 9 → mid = 4, value 16. 23 > 16, so low = 5.",
        "low = 5, high = 9 → mid = 7, value 56. 23 < 56, so high = 6.",
        "low = 5, high = 6 → mid = 5, value 23. Found at index 5.",
        "Three comparisons instead of six for a linear scan.",
    ]},
    "diagram": {"title": "One step of binary search", "kind": "flow", "nodes": [
        {"id": "mid", "label": "Check middle", "detail": "mid = low + (high - low) // 2"},
        {"id": "eq", "label": "Equal?", "detail": "If list[mid] equals the target, return mid."},
        {"id": "left", "label": "Go left", "detail": "Target is smaller: set high = mid - 1."},
        {"id": "right", "label": "Go right", "detail": "Target is larger: set low = mid + 1."},
        {"id": "stop", "label": "Stop", "detail": "If low > high, the target is not in the list."},
    ], "edges": [
        {"source": "mid", "target": "eq", "label": "compare"},
        {"source": "eq", "target": "left", "label": "smaller"},
        {"source": "eq", "target": "right", "label": "larger"},
        {"source": "left", "target": "stop", "label": "empty?"},
        {"source": "right", "target": "stop", "label": "empty?"},
    ]},
    "mindmap": {"center": "Binary search", "branches": [
        {"label": "Requirement", "children": ["Sorted data", "Random access"]},
        {"label": "Steps", "children": ["Pick middle", "Compare", "Discard half"]},
        {"label": "Complexity", "children": ["O(log n) time", "O(1) space"]},
        {"label": "Pitfalls", "children": ["Off-by-one", "Overflow in mid", "Unsorted input"]},
        {"label": "Uses", "children": ["Dictionaries", "Databases", "git bisect"]},
    ]},
    "flashcards": [
        {"front": "Precondition", "back": "The list must be sorted."},
        {"front": "Time complexity", "back": "O(log n) — the search space halves every step."},
        {"front": "Safe midpoint", "back": "mid = low + (high - low) // 2"},
        {"front": "Loop condition", "back": "while low <= high"},
    ],
    "quiz": [
        q_mcq("What must be true before using binary search?", ["The list is sorted", "The list has no duplicates", "The list is short", "The target exists"], "The list is sorted", "Discarding half only works when order tells you which half the target is in."),
        q_mcq("About how many comparisons for 1,000,000 items?", ["20", "1,000", "500,000", "1,000,000"], "20", "2²⁰ is about one million, so about 20 halvings."),
        q_fill("If the target is larger than the middle value, set low = mid + ___.", "1", "mid has been checked, so the next candidate is one to the right."),
        q_tf("Binary search works on any unsorted list.", False, "Without sorting, the comparison does not tell you which half to keep."),
        q_order("Put one round of binary search in order.", ["Compute the middle index", "Compare the middle value with the target", "Discard the half that cannot contain it", "Repeat on the remaining half"], "Each round computes mid, compares, then shrinks the range."),
    ],
    "next_topics": ["Binary search trees", "Lower and upper bound", "Sorting algorithms"],
    "fun_fact": "A famous bug in Java's binary search survived for nine years: (low + high) / 2 overflowed on very large arrays.",
}

NEURAL_NETWORKS = {
    "title": "Neural Networks",
    "emoji": "🧠",
    "hook": "Your phone recognises your face, translates speech and finishes your sentences. Under the hood, most of that is one idea repeated millions of times: a neural network.",
    "sections": [
        {"heading": "Neurons as tiny calculators", "body": "An artificial neuron takes several numbers as input, multiplies each by a weight, adds a bias, and passes the total through an activation function such as ReLU. The weights decide how much each input matters.", "highlight": "multiplies each by a weight"},
        {"heading": "Layers", "body": "Neurons are stacked in layers. The input layer receives raw data, hidden layers combine simple patterns into complex ones, and the output layer produces the prediction. Deep learning simply means many hidden layers.", "highlight": "hidden layers combine simple patterns into complex ones"},
        {"heading": "How it learns", "body": "The network makes a prediction, a loss function measures how wrong it is, and backpropagation computes how each weight contributed to the error. Gradient descent then nudges every weight to reduce the loss. Repeat over many examples and the network improves.", "highlight": "backpropagation"},
    ],
    "analogy": "Think of a group of judges scoring a dance. Each judge watches different things (inputs) and their opinions count differently (weights). After each competition the head judge tells them how far off the final score was, and they adjust how much they trust each cue.",
    "example": {"title": "One neuron deciding 'go outside?'", "steps": [
        "Inputs: sunny = 1, temperature score = 0.8, homework done = 0.",
        "Weights: 2.0, 1.5, 3.0; bias = -2.",
        "Sum = 2(1) + 1.5(0.8) + 3(0) − 2 = 1.2.",
        "ReLU(1.2) = 1.2 > 0, so the neuron 'fires': go outside.",
    ]},
    "diagram": {"title": "A small network", "kind": "flow", "nodes": [
        {"id": "x", "label": "Input layer", "detail": "Raw features, such as pixel brightness."},
        {"id": "h1", "label": "Hidden layer 1", "detail": "Detects simple patterns such as edges."},
        {"id": "h2", "label": "Hidden layer 2", "detail": "Combines edges into shapes such as eyes."},
        {"id": "y", "label": "Output", "detail": "Final prediction, such as 'cat' with 92% probability."},
        {"id": "loss", "label": "Loss", "detail": "Measures error; drives weight updates by backpropagation."},
    ], "edges": [
        {"source": "x", "target": "h1", "label": "weights"},
        {"source": "h1", "target": "h2", "label": "weights"},
        {"source": "h2", "target": "y", "label": "weights"},
        {"source": "y", "target": "loss", "label": "compare"},
        {"source": "loss", "target": "h1", "label": "backprop"},
    ]},
    "mindmap": {"center": "Neural network", "branches": [
        {"label": "Building blocks", "children": ["Neuron", "Weight", "Bias", "Activation"]},
        {"label": "Structure", "children": ["Input layer", "Hidden layers", "Output layer"]},
        {"label": "Training", "children": ["Loss", "Backpropagation", "Gradient descent"]},
        {"label": "Types", "children": ["CNN", "RNN", "Transformer"]},
        {"label": "Risks", "children": ["Overfitting", "Bias in data"]},
    ]},
    "flashcards": [
        {"front": "Weight", "back": "A learned number that scales how much an input matters."},
        {"front": "Activation function", "back": "A non-linear function, like ReLU, applied to a neuron's sum."},
        {"front": "Backpropagation", "back": "Computing each weight's contribution to the error using the chain rule."},
        {"front": "Overfitting", "back": "Memorising training data instead of learning patterns that generalise."},
    ],
    "quiz": [
        q_mcq("What does a weight control?", ["How much an input influences the output", "The number of layers", "The learning rate", "The size of the dataset"], "How much an input influences the output", "Each input is multiplied by its weight before summing."),
        q_fill("The algorithm that sends error backwards to update weights is ___.", "backpropagation", "Backpropagation applies the chain rule layer by layer."),
        q_tf("Without activation functions, a deep network behaves like a single linear model.", True, "Stacked linear layers collapse into one linear layer; non-linearity adds expressive power."),
        q_order("Order one training step.", ["Forward pass makes a prediction", "Loss measures the error", "Backpropagation computes gradients", "Weights are updated"], "Predict, measure, attribute, adjust."),
        q_mcq("Which sign suggests overfitting?", ["Low training error, high test error", "High training and test error", "Equal training and test error", "Low test error only"], "Low training error, high test error", "The model fits seen data but fails on new data."),
    ],
    "next_topics": ["Gradient descent", "Convolutional neural networks", "Transformers"],
    "fun_fact": "The first artificial neuron, the perceptron, was built as a room-sized machine in 1958 and learned to tell left from right marks on cards.",
}

QUICK_LIBRARY = [
    (("solar system", "planet", "planets", "sun", "space"), SOLAR_SYSTEM),
    (("photosynthesis", "plants make food", "chlorophyll"), PHOTOSYNTHESIS),
    (("binary search", "bisection", "search algorithm"), BINARY_SEARCH),
    (("neural network", "neural networks", "deep learning", "neuron", "perceptron"), NEURAL_NETWORKS),
]

# ---------------------------------------------------------------------------
# Complete sample course: Python programming
# ---------------------------------------------------------------------------

PYTHON_OUTLINE = {
    "title": "Python Programming from Zero",
    "emoji": "🐍",
    "summary": "Go from never having coded to writing small, useful Python programs. Each chapter has an interactive lesson, a diagram and a quick check.",
    "outcomes": ["Write and run Python scripts", "Store data in variables, lists and dictionaries", "Control a program with conditions and loops", "Organise code into functions"],
    "modules": [
        {"title": "Getting started", "chapters": [
            {"title": "Your first program", "objective": "Run a script and print output", "concepts": ["print", "running code", "comments"], "minutes": 20},
            {"title": "Variables and types", "objective": "Store and combine numbers and text", "concepts": ["variables", "int", "float", "str"], "minutes": 25},
        ]},
        {"title": "Making decisions", "chapters": [
            {"title": "Conditions with if", "objective": "Choose what code runs", "concepts": ["if", "elif", "else", "comparisons"], "minutes": 25},
            {"title": "Loops", "objective": "Repeat work with for and while", "concepts": ["for", "while", "range"], "minutes": 30},
        ]},
        {"title": "Organising code and data", "chapters": [
            {"title": "Lists and dictionaries", "objective": "Group related data", "concepts": ["list", "index", "dict", "keys"], "minutes": 30},
            {"title": "Functions", "objective": "Package reusable logic", "concepts": ["def", "parameters", "return"], "minutes": 30},
        ]},
    ],
}

PYTHON_LESSONS = [
    {
        "title": "Your first program", "emoji": "👋",
        "hook": "Programming is giving a computer exact instructions. In Python, your very first instruction can be one line long.",
        "sections": [
            {"heading": "Talking to the computer", "body": "Python reads your file from top to bottom and runs one line at a time. The print() function shows text on the screen. Text must sit inside quotes so Python knows it is a message, not a command.", "highlight": "from top to bottom"},
            {"heading": "Running a script", "body": "Save your code in a file ending in .py, then run python hello.py in a terminal. You can also type lines directly into the interactive shell to experiment.", "highlight": "ending in .py"},
            {"heading": "Comments", "body": "Anything after a # symbol is a comment. Python ignores it, but people reading your code will thank you for explaining why something is done.", "highlight": "Python ignores it"},
        ],
        "analogy": "A script is a recipe. Python is a very literal cook who follows every step in order and does exactly what is written — no more, no less.",
        "example": {"title": "hello.py", "steps": ["# My first program", "print(\"Hello, world!\")", "print(\"I am learning Python\")", "Run it: python hello.py → two lines appear."]},
        "diagram": {"title": "From file to output", "kind": "flow", "nodes": [
            {"id": "write", "label": "Write code", "detail": "Type instructions in hello.py."},
            {"id": "run", "label": "Run python", "detail": "The interpreter reads the file."},
            {"id": "exec", "label": "Execute lines", "detail": "Line 1, then line 2, in order."},
            {"id": "out", "label": "See output", "detail": "print() writes to the screen."},
        ], "edges": [{"source": "write", "target": "run"}, {"source": "run", "target": "exec"}, {"source": "exec", "target": "out"}]},
        "mindmap": {"center": "First program", "branches": [
            {"label": "print()", "children": ["Shows text", "Needs quotes"]},
            {"label": "Files", "children": [".py extension", "python file.py"]},
            {"label": "Comments", "children": ["Start with #", "Ignored by Python"]},
        ]},
        "flashcards": [{"front": "print()", "back": "Displays a value on the screen."}, {"front": "#", "back": "Starts a comment."}, {"front": "String", "back": "Text inside quotes."}],
        "quiz": [
            q_mcq("Which line prints Hi?", ["print(Hi)", "print(\"Hi\")", "echo \"Hi\"", "say Hi"], "print(\"Hi\")", "Text needs quotes inside print()."),
            q_tf("Python runs the lines of a script in order from top to bottom.", True, "Unless you add loops or functions, execution is top to bottom."),
            q_fill("A comment starts with the ___ symbol.", "#", "Everything after # on that line is ignored."),
            q_order("Order the steps to see your program's output.", ["Write code in a .py file", "Run python with the file name", "Python executes each line", "Output appears on screen"], "Write, run, execute, see."),
        ],
        "next_topics": ["Variables and types"], "fun_fact": "Python is named after the comedy group Monty Python, not the snake.",
    },
    {
        "title": "Variables and types", "emoji": "📦",
        "hook": "Programs need memory. Variables let you give a name to a value so you can use it again later.",
        "sections": [
            {"heading": "Naming values", "body": "A variable is a name that points to a value: age = 19 stores 19 under the name age. The = sign means assign, not equals. You can reassign it later, for example age = age + 1.", "highlight": "The = sign means assign"},
            {"heading": "Basic types", "body": "Whole numbers are int (19), decimals are float (3.5), text is str (\"Ali\") and True or False are bool. type(x) tells you a value's type.", "highlight": "type(x)"},
            {"heading": "Mixing types", "body": "You can add numbers to numbers and strings to strings, but \"Age: \" + 19 fails. Convert first with str(19), or use an f-string: f\"Age: {age}\".", "highlight": "f-string"},
        ],
        "analogy": "A variable is a labelled jar. The label is the name, and the thing inside is the value. You can empty the jar and put something new in, but the label stays the same.",
        "example": {"title": "A tiny profile", "steps": ["name = \"Ali\"", "age = 19", "age = age + 1", "print(f\"{name} will be {age}\") → Ali will be 20"]},
        "diagram": {"title": "Python's basic types", "kind": "hierarchy", "nodes": [
            {"id": "v", "label": "Value", "detail": "Every value has a type."},
            {"id": "i", "label": "int", "detail": "Whole numbers: 7, -3, 2026"},
            {"id": "f", "label": "float", "detail": "Decimals: 3.14, 0.5"},
            {"id": "s", "label": "str", "detail": "Text in quotes: \"hello\""},
            {"id": "b", "label": "bool", "detail": "True or False"},
        ], "edges": [{"source": "v", "target": "i"}, {"source": "v", "target": "f"}, {"source": "v", "target": "s"}, {"source": "v", "target": "b"}]},
        "mindmap": {"center": "Variables", "branches": [
            {"label": "Assignment", "children": ["name = value", "Reassign anytime"]},
            {"label": "Types", "children": ["int", "float", "str", "bool"]},
            {"label": "Conversion", "children": ["str()", "int()", "float()"]},
            {"label": "Formatting", "children": ["f-strings", "{placeholders}"]},
        ]},
        "flashcards": [{"front": "int", "back": "A whole number type."}, {"front": "str", "back": "A text type, written in quotes."}, {"front": "f-string", "back": "f\"...{x}...\" inserts values into text."}, {"front": "=", "back": "Assignment: store the right side under the left name."}],
        "quiz": [
            q_mcq("What type is 3.5?", ["int", "float", "str", "bool"], "float", "Numbers with a decimal point are floats."),
            q_tf("In Python, = checks whether two values are equal.", False, "= assigns. == compares."),
            q_fill("To turn the number 19 into text, use ___(19).", "str", "str() converts a value to its text form."),
            q_mcq("After x = 5 then x = x + 2, what is x?", ["5", "2", "7", "52"], "7", "The right side is evaluated first: 5 + 2 = 7."),
        ],
        "next_topics": ["Conditions with if"], "fun_fact": "Python integers can be as big as your memory allows — try 2 ** 1000.",
    },
    {
        "title": "Conditions with if", "emoji": "🔀",
        "hook": "Real programs make choices: show a discount, deny a login, wish someone happy birthday. That is what if statements are for.",
        "sections": [
            {"heading": "The if statement", "body": "if checks a condition. When it is True, the indented block underneath runs; otherwise Python skips it. Indentation is not decoration in Python — it defines which lines belong to the if.", "highlight": "Indentation is not decoration"},
            {"heading": "elif and else", "body": "Add elif to test another condition when the first was False, and else to catch everything left over. Python checks them top to bottom and runs only the first matching block.", "highlight": "runs only the first matching block"},
            {"heading": "Comparisons", "body": "Use == for equal, != for not equal, and <, >, <=, >= for ordering. Combine conditions with and, or and not.", "highlight": "== for equal"},
        ],
        "analogy": "An if chain is a railway junction. The train (your program) checks each signal in order and takes the first track that shows green.",
        "example": {"title": "Grade calculator", "steps": ["score = 72", "if score >= 90: print(\"A\")", "elif score >= 70: print(\"B\")  ← this runs", "else: print(\"Keep practising\")"]},
        "diagram": {"title": "Decision flow", "kind": "flow", "nodes": [
            {"id": "c1", "label": "score >= 90?", "detail": "First check."},
            {"id": "a", "label": "Print A", "detail": "Runs if the first check is True."},
            {"id": "c2", "label": "score >= 70?", "detail": "Checked only if the first was False."},
            {"id": "b", "label": "Print B", "detail": "Runs if the second check is True."},
            {"id": "e", "label": "else", "detail": "Runs if nothing above matched."},
        ], "edges": [{"source": "c1", "target": "a", "label": "yes"}, {"source": "c1", "target": "c2", "label": "no"}, {"source": "c2", "target": "b", "label": "yes"}, {"source": "c2", "target": "e", "label": "no"}]},
        "mindmap": {"center": "Conditions", "branches": [
            {"label": "Keywords", "children": ["if", "elif", "else"]},
            {"label": "Comparisons", "children": ["==", "!=", "< >", "<= >="]},
            {"label": "Logic", "children": ["and", "or", "not"]},
            {"label": "Rules", "children": ["Colon at end", "Indent the block"]},
        ]},
        "flashcards": [{"front": "elif", "back": "Another condition checked only if earlier ones were False."}, {"front": "==", "back": "Checks equality."}, {"front": "and", "back": "True only if both sides are True."}],
        "quiz": [
            q_mcq("Which operator checks 'not equal'?", ["=/", "!=", "<>", "=!"], "!=", "!= means not equal in Python."),
            q_tf("If the first if is True, Python still checks the elif below it.", False, "Only the first matching block runs; the rest are skipped."),
            q_fill("The block that runs when no condition matched starts with ___.", "else", "else catches everything that did not match."),
            q_mcq("score = 72. Which prints? if score>=90: A, elif score>=70: B, else: C", ["A", "B", "C", "Nothing"], "B", "72 fails >= 90 but passes >= 70."),
        ],
        "next_topics": ["Loops"], "fun_fact": "Python 3.10 added a match statement for pattern matching — a powerful cousin of if/elif.",
    },
    {
        "title": "Loops", "emoji": "🔁",
        "hook": "Printing 1 to 1,000 by hand would take an hour. A loop does it in two lines.",
        "sections": [
            {"heading": "for loops", "body": "A for loop repeats a block once for each item in a sequence. for i in range(5) runs five times with i = 0, 1, 2, 3, 4. range(start, stop) stops before stop.", "highlight": "stops before stop"},
            {"heading": "while loops", "body": "A while loop keeps running as long as its condition is True. Make sure something inside changes the condition, or the loop will never end.", "highlight": "as long as its condition is True"},
            {"heading": "break and continue", "body": "break exits the loop immediately. continue skips the rest of the current round and moves to the next item.", "highlight": "break exits the loop"},
        ],
        "analogy": "A for loop is a teacher calling every name on the register. A while loop is a kid asking 'are we there yet?' until the answer becomes yes.",
        "example": {"title": "Sum 1 to 5", "steps": ["total = 0", "for n in range(1, 6):", "    total = total + n", "print(total) → 15"]},
        "diagram": {"title": "How a loop runs", "kind": "cycle", "nodes": [
            {"id": "check", "label": "Check condition", "detail": "Is there another item, or is the condition still True?"},
            {"id": "body", "label": "Run the body", "detail": "Execute the indented block."},
            {"id": "update", "label": "Move forward", "detail": "Take the next item or update the variable."},
        ], "edges": [{"source": "check", "target": "body", "label": "yes"}, {"source": "body", "target": "update"}, {"source": "update", "target": "check"}]},
        "mindmap": {"center": "Loops", "branches": [
            {"label": "for", "children": ["Over a sequence", "range()"]},
            {"label": "while", "children": ["Until condition False", "Avoid infinite loops"]},
            {"label": "Control", "children": ["break", "continue"]},
            {"label": "Patterns", "children": ["Running total", "Counting", "Searching"]},
        ]},
        "flashcards": [{"front": "range(3)", "back": "0, 1, 2"}, {"front": "break", "back": "Exit the loop now."}, {"front": "continue", "back": "Skip to the next iteration."}, {"front": "Infinite loop", "back": "A loop whose condition never becomes False."}],
        "quiz": [
            q_mcq("What does range(2, 5) produce?", ["2, 3, 4, 5", "2, 3, 4", "3, 4, 5", "0, 1, 2, 3, 4"], "2, 3, 4", "range stops before the stop value."),
            q_fill("To leave a loop immediately, use ___.", "break", "break ends the loop at once."),
            q_tf("A while loop may run forever if its condition never changes.", True, "Something inside must eventually make the condition False."),
            q_order("Order one pass of a for loop.", ["Take the next item", "Run the body with that item", "Return to check for more items", "Stop when items run out"], "Take, run, check, stop."),
        ],
        "next_topics": ["Lists and dictionaries"], "fun_fact": "Python's for loop works on anything iterable — even the characters of a string.",
    },
    {
        "title": "Lists and dictionaries", "emoji": "🗂️",
        "hook": "One variable per value gets messy fast. Lists and dictionaries let you keep whole collections under one name.",
        "sections": [
            {"heading": "Lists", "body": "A list is an ordered collection: marks = [78, 92, 64]. Items are numbered from 0, so marks[0] is 78. Add with append(), count with len(), and loop with for m in marks.", "highlight": "numbered from 0"},
            {"heading": "Dictionaries", "body": "A dictionary stores key–value pairs: student = {\"name\": \"Ali\", \"year\": 2}. Look values up by key with student[\"name\"] instead of by position.", "highlight": "key–value pairs"},
            {"heading": "Choosing one", "body": "Use a list when order matters and items are similar. Use a dictionary when you want to look things up by a meaningful label.", "highlight": "look things up by a meaningful label"},
        ],
        "analogy": "A list is a numbered queue at a ticket counter. A dictionary is a contacts app: you find someone by their name, not by where they stand.",
        "example": {"title": "Class average", "steps": ["marks = [78, 92, 64]", "marks.append(86)", "avg = sum(marks) / len(marks)", "print(avg) → 80.0"]},
        "diagram": {"title": "List vs dictionary", "kind": "compare", "nodes": [
            {"id": "l", "label": "List", "detail": "Ordered; access by index: items[0]."},
            {"id": "d", "label": "Dictionary", "detail": "Keyed; access by key: info[\"name\"]."},
            {"id": "lu", "label": "Good for sequences", "detail": "Scores, steps, playlists."},
            {"id": "du", "label": "Good for lookups", "detail": "Profiles, settings, word counts."},
        ], "edges": [{"source": "l", "target": "lu"}, {"source": "d", "target": "du"}]},
        "mindmap": {"center": "Collections", "branches": [
            {"label": "List", "children": ["[ ]", "Index from 0", "append()"]},
            {"label": "Dictionary", "children": ["{ }", "Keys", "Values"]},
            {"label": "Helpers", "children": ["len()", "sum()", "in"]},
        ]},
        "flashcards": [{"front": "items[0]", "back": "The first element of a list."}, {"front": "append()", "back": "Adds an item to the end of a list."}, {"front": "dict", "back": "A collection of key–value pairs."}],
        "quiz": [
            q_mcq("nums = [4, 8, 15]. What is nums[1]?", ["4", "8", "15", "Error"], "8", "Indexing starts at 0, so index 1 is the second item."),
            q_tf("Dictionary values are looked up by key.", True, "info[\"name\"] uses the key \"name\"."),
            q_fill("To add an item to the end of a list, call ___().", "append", "list.append(x) adds x at the end."),
            q_mcq("Best structure to store a student's name, age and city?", ["List", "Dictionary", "Two variables", "A string"], "Dictionary", "Labelled fields fit key–value pairs."),
        ],
        "next_topics": ["Functions"], "fun_fact": "Since Python 3.7, dictionaries remember the order you inserted keys.",
    },
    {
        "title": "Functions", "emoji": "🧩",
        "hook": "Copy-pasting code is how bugs multiply. Functions let you write logic once and reuse it anywhere.",
        "sections": [
            {"heading": "Defining a function", "body": "def creates a function: def greet(name): followed by an indented body. Calling greet(\"Ali\") runs that body with name set to \"Ali\".", "highlight": "def creates a function"},
            {"heading": "Returning results", "body": "return sends a value back to whoever called the function. Without return, a function gives back None. print shows a value; return hands it over for more use.", "highlight": "print shows a value; return hands it over"},
            {"heading": "Why it helps", "body": "Functions give a name to an idea, keep code short, and let you test pieces separately. A good function does one job.", "highlight": "A good function does one job"},
        ],
        "analogy": "A function is a vending machine. You put in inputs (parameters), it does its work inside, and it hands back an output (the return value).",
        "example": {"title": "Area of a rectangle", "steps": ["def area(w, h):", "    return w * h", "big = area(5, 4)", "print(big + 1) → 21"]},
        "diagram": {"title": "A function call", "kind": "flow", "nodes": [
            {"id": "call", "label": "area(5, 4)", "detail": "The call passes arguments."},
            {"id": "params", "label": "w=5, h=4", "detail": "Arguments fill the parameters."},
            {"id": "body", "label": "w * h", "detail": "The body runs."},
            {"id": "ret", "label": "return 20", "detail": "The result goes back to the caller."},
        ], "edges": [{"source": "call", "target": "params"}, {"source": "params", "target": "body"}, {"source": "body", "target": "ret"}]},
        "mindmap": {"center": "Functions", "branches": [
            {"label": "Define", "children": ["def name():", "Indented body"]},
            {"label": "Inputs", "children": ["Parameters", "Arguments", "Defaults"]},
            {"label": "Output", "children": ["return", "None if missing"]},
            {"label": "Benefits", "children": ["Reuse", "Readability", "Testing"]},
        ]},
        "flashcards": [{"front": "Parameter", "back": "A name in the function definition that receives a value."}, {"front": "Argument", "back": "The actual value passed in a call."}, {"front": "return", "back": "Sends a result back to the caller."}],
        "quiz": [
            q_mcq("Which keyword defines a function?", ["func", "define", "def", "function"], "def", "Python uses def."),
            q_tf("A function without return gives back None.", True, "None is the default return value."),
            q_fill("To send a value back from a function, use ___.", "return", "return ends the function and hands back a value."),
            q_order("Order what happens in area(5, 4).", ["The call passes 5 and 4", "Parameters w and h receive them", "The body computes w * h", "return gives back 20"], "Call, bind, compute, return."),
        ],
        "next_topics": ["Modules", "Error handling", "Files"], "fun_fact": "In Python, functions are values too — you can store them in lists and pass them to other functions.",
    },
]

DEMO_COURSES = [
    (("python",), PYTHON_OUTLINE, PYTHON_LESSONS),
]

SAMPLE_TOPICS = ["The solar system", "Photosynthesis", "Binary search", "Neural networks"]
SAMPLE_COURSES = ["Python programming"]


def _match(goal: str, keys) -> bool:
    text = " " + re.sub(r"[^a-z0-9 ]+", " ", goal.lower()) + " "
    return any(f" {k} " in text for k in keys)


DEMO_NOTES = __import__("pathlib").Path(__file__).resolve().parent / "demo_notes"
NOTES_FILE = {"The Solar System": "solar-system", "Photosynthesis": "photosynthesis", "Binary Search": "binary-search",
              "Neural Networks": "neural-networks"}


def find_lesson(goal: str):
    """Sample lesson for the goal, with its pre-written exam notes so the notes view works offline too."""
    for keys, lesson in QUICK_LIBRARY:
        if _match(goal, keys):
            path = DEMO_NOTES / f"{NOTES_FILE.get(lesson['title'], '')}.md"
            if path.is_file():
                return {**lesson, "notes": path.read_text(encoding="utf-8")}
            return lesson
    return None


def find_course(goal: str):
    for keys, outline, lessons in DEMO_COURSES:
        if _match(goal, keys):
            return outline, lessons
    return None


def chapter_lesson(outline_title: str, chapter_index: int):
    for _keys, outline, lessons in DEMO_COURSES:
        if outline["title"] == outline_title and chapter_index < len(lessons):
            return lessons[chapter_index]
    return None


# ---------------------------------------------------------------------------
# Card-style extras (points, visual, quick check) for the sample lessons
# ---------------------------------------------------------------------------

def _v(kind, *items):
    return {"kind": kind, "items": [{"icon": i, "label": l, "text": t} for i, l, t in items]}


def _c(prompt, options, answer, why):
    return {"prompt": prompt, "options": options, "answer": answer, "why": why}


EXTRAS = {
    "The Solar System": [
        dict(points=["The Sun sits in the middle.", "Eight planets travel around it.", "Moons travel around planets.", "Gravity holds the whole family together."],
             highlight="The Sun plus everything that circles it",
             visual=_v("icons", ("☀️", "Sun", "A star at the centre"), ("🪐", "8 planets", "Circle the Sun"), ("🌙", "Moons", "Circle planets")),
             check=_c("What keeps planets going around the Sun?", ["Wind", "Gravity", "Magnets"], "Gravity", "The Sun's gravity pulls every planet towards it.")),
        dict(points=["The four closest planets are small and rocky.", "The four farthest planets are huge balls of gas and ice.", "Jupiter is so big all other planets could fit inside."],
             highlight="Near planets are rocky, far ones are giants",
             visual=_v("compare", ("🪨", "Rocky", "Mercury, Venus, Earth, Mars"), ("🌀", "Giants", "Jupiter, Saturn, Uranus, Neptune")),
             check=_c("Which planet is a gas giant?", ["Mars", "Saturn"], "Saturn", "Saturn is one of the four giant planets.")),
        dict(points=["Planets always move forward.", "The Sun's gravity keeps pulling them in.", "Together that makes a curved path: an orbit.", "One orbit of Earth takes one year."],
             highlight="Forward motion + gravity = an orbit",
             visual=_v("stat", ("🌍", "365 days", "for Earth to orbit the Sun once")),
             check=_c("One trip of Earth around the Sun is a…", ["Day", "Year", "Month"], "Year", "A day is one spin; a year is one full orbit.")),
    ],
    "Photosynthesis": [
        dict(points=["Plants make their own food from light.", "It happens in the leaves.", "Tiny green parts called chloroplasts do the work."],
             highlight="Light energy becomes stored sugar",
             visual=_v("steps", ("☀️", "Light", "hits the leaf"), ("🍃", "Chloroplast", "captures it"), ("🍬", "Sugar", "stores the energy")),
             check=_c("Where does photosynthesis mostly happen?", ["Roots", "Leaves", "Flowers"], "Leaves", "Leaves are packed with chloroplasts.")),
        dict(points=["Carbon dioxide comes in from the air.", "Water comes up from the roots.", "Light joins them into glucose.", "Oxygen is released as a by-product."],
             highlight="CO₂ + water + light → glucose + oxygen",
             visual=_v("compare", ("📥", "In", "Carbon dioxide, water, light"), ("📤", "Out", "Glucose and oxygen")),
             check=_c("Which gas do plants give out?", ["Oxygen", "Carbon dioxide"], "Oxygen", "Oxygen comes from splitting water.")),
        dict(points=["Stage 1: light reactions split water and make energy carriers.", "Stage 2: the Calvin cycle uses those carriers to build sugar."],
             highlight="Light reactions power the Calvin cycle",
             visual=_v("steps", ("⚡", "Light reactions", "make ATP + NADPH"), ("🔄", "Calvin cycle", "builds sugar from CO₂")),
             check=_c("What powers the Calvin cycle?", ["ATP and NADPH", "Moonlight", "Soil minerals"], "ATP and NADPH", "Energy carriers from the light reactions drive it.")),
    ],
    "Binary Search": [
        dict(points=["Look at the middle item of a sorted list.", "Target smaller? Throw away the right half.", "Target bigger? Throw away the left half.", "Repeat until found."],
             highlight="Check the middle, discard half, repeat",
             visual=_v("steps", ("🎯", "Check middle", "compare with target"), ("✂️", "Cut in half", "keep the side it's in"), ("🔁", "Repeat", "until found or empty")),
             check=_c("What must be true before binary search?", ["List is sorted", "List is short"], "List is sorted", "Halving only works when order tells you which side to keep.")),
        dict(points=["Every step halves the remaining items.", "So n items need about log₂(n) steps.", "A million items take only about 20 checks."],
             highlight="Halving each step makes it O(log n)",
             visual=_v("stat", ("⚡", "20 steps", "to search 1,000,000 sorted items")),
             check=_c("About how many checks for 1,000 items?", ["10", "500", "1,000"], "10", "2¹⁰ is about 1,000.")),
        dict(points=["The list must be sorted.", "Use mid = low + (high − low) // 2.", "Move to mid + 1 or mid − 1 so the range always shrinks."],
             highlight="Sorted input and careful bounds",
             visual=_v("compare", ("✅", "Do", "Sort first, shrink the range")), check=None),
    ],
    "Neural Networks": [
        dict(points=["A neuron takes in several numbers.", "Each number is multiplied by a weight.", "It adds them up with a bias.", "An activation function decides the output."],
             highlight="Weights decide how much each input matters",
             visual=_v("steps", ("🔢", "Inputs", "numbers come in"), ("⚖️", "Weights", "scale each input"), ("➕", "Sum + bias", "add it up"), ("💡", "Activation", "decide output")),
             check=_c("What does a weight control?", ["How much an input matters", "How many layers exist"], "How much an input matters", "Each input is multiplied by its weight.")),
        dict(points=["Neurons are stacked in layers.", "Early layers spot simple patterns like edges.", "Later layers combine them into shapes and objects.", "Many hidden layers = deep learning."],
             highlight="Layers build simple patterns into complex ones",
             visual=_v("steps", ("🖼️", "Input", "raw pixels"), ("〰️", "Hidden 1", "edges"), ("👁️", "Hidden 2", "shapes"), ("🐱", "Output", "“cat”")),
             check=_c("What does 'deep' learning mean?", ["Many hidden layers", "Very large images"], "Many hidden layers", "Depth is the number of layers.")),
        dict(points=["The network makes a guess.", "A loss function measures how wrong it was.", "Backpropagation finds which weights caused the error.", "Gradient descent nudges them to do better."],
             highlight="Guess, measure, adjust, repeat",
             visual=_v("steps", ("🎲", "Guess", "forward pass"), ("📏", "Loss", "measure error"), ("↩️", "Backprop", "find blame"), ("🔧", "Update", "adjust weights")),
             check=_c("What measures how wrong a prediction is?", ["Loss function", "Activation"], "Loss function", "The loss turns error into a number to minimise.")),
    ],
}

for _lesson in (SOLAR_SYSTEM, PHOTOSYNTHESIS, BINARY_SEARCH, NEURAL_NETWORKS):
    for _sec, _extra in zip(_lesson["sections"], EXTRAS[_lesson["title"]]):
        _sec.update(_extra)


# Showcase the richer visuals and emoji points in the samples.
NEURAL_NETWORKS["sections"][0]["points"] = ["🔢 A neuron takes in several numbers.", "⚖️ Each number is multiplied by a weight.", "➕ It adds them up with a bias.", "💡 An activation function decides the output."]
NEURAL_NETWORKS["sections"][1]["points"] = ["🧱 Neurons are stacked in layers.", "〰️ Early layers spot simple patterns like edges.", "👁️ Later layers combine them into shapes and objects.", "🏗️ Many hidden layers = deep learning."]
NEURAL_NETWORKS["sections"][2]["points"] = ["🎲 The network makes a guess.", "📏 A loss function measures how wrong it was.", "↩️ Backpropagation finds which weights caused the error.", "🔧 Gradient descent nudges them to do better."]
NEURAL_NETWORKS["sections"][2]["visual"] = _v("cycle", ("🎲", "Guess", ""), ("📏", "Measure", ""), ("↩️", "Blame", ""), ("🔧", "Adjust", ""))
BINARY_SEARCH["sections"][1]["visual"] = _v("bars", ("🐢", "Linear search", "1000000 checks"), ("⚡", "Binary search", "20 checks"))
BINARY_SEARCH["sections"][1]["points"] = ["✂️ Every step halves the remaining items.", "📐 So n items need about log₂(n) steps.", "🤯 A million items take only about 20 checks."]
PHOTOSYNTHESIS["sections"][0]["visual"] = _v("myth", ("🪴", "Plants eat soil", "Soil gives minerals, not food"), ("☀️", "Plants make food from light", "Sugar is built in the leaves"))
PHOTOSYNTHESIS["sections"][0]["points"] = ["🍃 Plants make their own food from light.", "🌿 It happens in the leaves.", "🟢 Tiny green parts called chloroplasts do the work."]
SOLAR_SYSTEM["sections"][2]["visual"] = _v("timeline", ("🌍", "Day", "One spin on its axis"), ("🌓", "Month", "Moon circles Earth"), ("☀️", "Year", "Earth circles the Sun"))
