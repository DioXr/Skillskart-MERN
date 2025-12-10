const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import ALL models
const Language = require('./models/Language');
const Module = require('./models/Module');
const Topic = require('./models/Topic');
const ContentBlock = require('./models/ContentBlock');
const Quiz = require('./models/Quiz');
const Admin = require('./models/Admin');
const User = require('./models/User');
const NoteRequest = require('./models/NoteRequest');

const MONGO_URI = 'mongodb://127.0.0.1:27017/skillskartDB';

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Clear ALL existing data
    console.log('Clearing old data...');
    await Language.deleteMany({});
    await Module.deleteMany({});
    await Topic.deleteMany({});
    await ContentBlock.deleteMany({});
    await Quiz.deleteMany({});
    await Admin.deleteMany({});
    await User.deleteMany({});
    await NoteRequest.deleteMany({});

    // 2. Create Languages
    console.log('Adding languages...');
    await Language.insertMany([
      { id: 'python', name: 'Python', description: 'A powerful language for web dev, data science, and AI.', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
      { id: 'javascript', name: 'JavaScript', description: 'The language of the web. Essential for frontend development.', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg' },
      { id: 'react', name: 'React', description: 'A JavaScript library for building user interfaces.', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
      { id: 'go', name: 'Go', description: 'Simple, reliable, and efficient software from Google.', image: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original-wordmark.svg' }
    ]);

    // 3. Create Admin
    console.log('Creating admin user...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    await Admin.create({ username: 'admin', password: hashedPassword, assigned_language_id: null });

    //Helper function to create content blocks
    const createContent = async (topicId, blocks) => {
      const contentBlocks = blocks.map((b, index) => ({ ...b, topicId, orderIndex: index + 1 }));
      await ContentBlock.insertMany(contentBlocks);
    };

    // ---------------- PYTHON ROADMAP ----------------
    console.log('Seeding Python...');
    
    // Module 1: Basics
    const pyMod1 = await Module.create({ languageId: 'python', title: 'Module 1: The Basics', orderIndex: 1 });
    const pyTop1_1 = await Topic.create({ moduleId: pyMod1._id, slug: 'python-variables', title: 'Variables & Data Types', isPremium: false });
    await createContent(pyTop1_1._id, [
      { type: 'paragraph', value: "Variables are containers for storing data values. Python has no command for declaring a variable. A variable is created the moment you first assign a value to it." },
      { type: 'code', value: "x = 5\ny = \"John\"\nprint(x)\nprint(y)" },
      { type: 'heading', value: "Casting" },
      { type: 'paragraph', value: "If you want to specify the data type of a variable, this can be done with casting." },
      { type: 'code', value: "x = str(3)    # x will be '3'\ny = int(3)    # y will be 3\nz = float(3)  # z will be 3.0" }
    ]);
    await Quiz.create({ topicId: pyTop1_1._id, questions: [{ question: "Which function converts a value to an integer?", options: ["str()", "int()", "float()"], correctAnswer: "int()" }] });

    // Module 2: Control Flow
    const pyMod2 = await Module.create({ languageId: 'python', title: 'Module 2: Control Flow', orderIndex: 2 });
    const pyTop2_1 = await Topic.create({ moduleId: pyMod2._id, slug: 'python-if-else', title: 'If...Else', isPremium: false });
    await createContent(pyTop2_1._id, [
      { type: 'paragraph', value: "Python supports the usual logical conditions from mathematics: Equals, Not Equals, Less than, etc." },
      { type: 'code', value: "a = 33\nb = 200\nif b > a:\n  print(\"b is greater than a\")" }
    ]);
    const pyTop2_2 = await Topic.create({ moduleId: pyMod2._id, slug: 'python-loops', title: 'While & For Loops', isPremium: true });
    await createContent(pyTop2_2._id, [
      { type: 'heading', value: "The While Loop" },
      { type: 'code', value: "i = 1\nwhile i < 6:\n  print(i)\n  i += 1" },
      { type: 'heading', value: "The For Loop" },
      { type: 'paragraph', value: "A for loop is used for iterating over a sequence (that is either a list, a tuple, a dictionary, a set, or a string)." }
    ]);

    // Module 3: Data Structures
    const pyMod3 = await Module.create({ languageId: 'python', title: 'Module 3: Data Structures', orderIndex: 3 });
    const pyTop3_1 = await Topic.create({ moduleId: pyMod3._id, slug: 'python-lists', title: 'Lists', isPremium: false });
    await createContent(pyTop3_1._id, [
        { type: 'paragraph', value: 'Lists are used to store multiple items in a single variable. Lists are one of 4 built-in data types in Python used to store collections of data.' },
        { type: 'code', value: 'mylist = ["apple", "banana", "cherry"]\nprint(mylist)' }
    ]);
    
    // Module 4: Functions
    const pyMod4 = await Module.create({ languageId: 'python', title: 'Module 4: Functions', orderIndex: 4 });
    const pyTop4_1 = await Topic.create({ moduleId: pyMod4._id, slug: 'python-functions', title: 'Creating Functions', isPremium: true });
    await createContent(pyTop4_1._id, [
        { type: 'paragraph', value: 'A function is a block of code which only runs when it is called. You can pass data, known as parameters, into a function.' },
        { type: 'code', value: 'def my_function():\n  print("Hello from a function")\n\nmy_function()' }
    ]);

    // Module 5: File Handling
    const pyMod5 = await Module.create({ languageId: 'python', title: 'Module 5: File Handling', orderIndex: 5 });
    const pyTop5_1 = await Topic.create({ moduleId: pyMod5._id, slug: 'python-files', title: 'Read/Write Files', isPremium: true });
    await createContent(pyTop5_1._id, [
        { type: 'paragraph', value: 'The key function for working with files in Python is the open() function. The open() function takes two parameters; filename, and mode.' },
        { type: 'code', value: 'f = open("demofile.txt", "r")\nprint(f.read())' }
    ]);


    // ---------------- JAVASCRIPT ROADMAP ----------------
    console.log('Seeding JavaScript...');

    // Module 1: JS Intro
    const jsMod1 = await Module.create({ languageId: 'javascript', title: 'Module 1: Fundamentals', orderIndex: 1 });
    const jsTop1_1 = await Topic.create({ moduleId: jsMod1._id, slug: 'js-variables', title: 'Let, Const, Var', isPremium: false });
    await createContent(jsTop1_1._id, [
        { type: 'paragraph', value: 'Variables are containers for storing data values. In modern JS, prefer let and const.' },
        { type: 'code', value: 'let name = "John";\nconst PI = 3.14;' }
    ]);

    // Module 2: Control Flow
    const jsMod2 = await Module.create({ languageId: 'javascript', title: 'Module 2: Control Flow', orderIndex: 2 });
    const jsTop2_1 = await Topic.create({ moduleId: jsMod2._id, slug: 'js-switch', title: 'Switch Statements', isPremium: false });
    await createContent(jsTop2_1._id, [
        { type: 'paragraph', value: 'The switch statement is used to perform different actions based on different conditions.' },
        { type: 'code', value: 'switch(expression) {\n  case x:\n    // code block\n    break;\n  case y:\n    // code block\n    break;\n  default:\n    // code block\n}' }
    ]);

    // Module 3: Functions
    const jsMod3 = await Module.create({ languageId: 'javascript', title: 'Module 3: Functions', orderIndex: 3 });
    const jsTop3_1 = await Topic.create({ moduleId: jsMod3._id, slug: 'js-arrow-functions', title: 'Arrow Functions', isPremium: true });
    await createContent(jsTop3_1._id, [
        { type: 'paragraph', value: 'Arrow functions allow us to write shorter function syntax.' },
        { type: 'code', value: 'hello = () => {\n  return "Hello World!";\n}' }
    ]);

    // Module 4: The DOM
    const jsMod4 = await Module.create({ languageId: 'javascript', title: 'Module 4: The DOM', orderIndex: 4 });
    const jsTop4_1 = await Topic.create({ moduleId: jsMod4._id, slug: 'js-dom-events', title: 'Events', isPremium: true });
    await createContent(jsTop4_1._id, [
        { type: 'paragraph', value: 'HTML events are "things" that happen to HTML elements. When JavaScript is used in HTML pages, JavaScript can "react" on these events.' },
        { type: 'code', value: '<button onclick="this.innerHTML = \'Ooops!\'">Click me</button>' }
    ]);

    // Module 5: Async JS
    const jsMod5 = await Module.create({ languageId: 'javascript', title: 'Module 5: Async JS', orderIndex: 5 });
    const jsTop5_1 = await Topic.create({ moduleId: jsMod5._id, slug: 'js-promises', title: 'Promises & Async/Await', isPremium: true });
    await createContent(jsTop5_1._id, [
        { type: 'paragraph', value: 'A Promise is a JavaScript object for producing code (producer) and consuming code (consumer) for async operations.' },
        { type: 'code', value: 'let myPromise = new Promise(function(myResolve, myReject) {\n  // "Producing Code" (May take some time)\n});' }
    ]);


    // ---------------- REACT ROADMAP ----------------
    console.log('Seeding React...');

    // Module 1: Basics
    const reMod1 = await Module.create({ languageId: 'react', title: 'Module 1: Basics', orderIndex: 1 });
    const reTop1_1 = await Topic.create({ moduleId: reMod1._id, slug: 'react-jsx', title: 'JSX', isPremium: false });
    await createContent(reTop1_1._id, [
        { type: 'paragraph', value: 'JSX stands for JavaScript XML. It allows us to write HTML in React.' },
        { type: 'code', value: 'const myElement = <h1>I Love JSX!</h1>;' }
    ]);

    // Module 2: Components
    const reMod2 = await Module.create({ languageId: 'react', title: 'Module 2: Components', orderIndex: 2 });
    const reTop2_1 = await Topic.create({ moduleId: reMod2._id, slug: 'react-props', title: 'Props', isPremium: false });
    await createContent(reTop2_1._id, [{ type: 'paragraph', value: 'Props are arguments passed into React components. They are passed to components via HTML attributes.' }]);

    // Module 3: Hooks
    const reMod3 = await Module.create({ languageId: 'react', title: 'Module 3: Hooks', orderIndex: 3 });
    const reTop3_1 = await Topic.create({ moduleId: reMod3._id, slug: 'react-usestate', title: 'useState', isPremium: true });
    await createContent(reTop3_1._id, [
        { type: 'paragraph', value: 'The React useState Hook allows us to track state in a function component.' },
        { type: 'code', value: 'import { useState } from "react";\n\nfunction FavoriteColor() {\n  const [color, setColor] = useState("red");\n}' }
    ]);
    const reTop3_2 = await Topic.create({ moduleId: reMod3._id, slug: 'react-useeffect', title: 'useEffect', isPremium: true });
    await createContent(reTop3_2._id, [{ type: 'paragraph', value: 'The useEffect Hook allows you to perform side effects in your components. Some examples of side effects are: fetching data, directly updating the DOM, and timers.' }]);

    // Module 4: Router
    const reMod4 = await Module.create({ languageId: 'react', title: 'Module 4: React Router', orderIndex: 4 });
    const reTop4_1 = await Topic.create({ moduleId: reMod4._id, slug: 'react-router-setup', title: 'Setup & Navigation', isPremium: true });
    await createContent(reTop4_1._id, [{ type: 'paragraph', value: 'React Router is the standard routing library for React.' }]);

    // Module 5: State Management
    const reMod5 = await Module.create({ languageId: 'react', title: 'Module 5: State Management', orderIndex: 5 });
    const reTop5_1 = await Topic.create({ moduleId: reMod5._id, slug: 'react-context', title: 'Context API', isPremium: true });
    await createContent(reTop5_1._id, [{ type: 'paragraph', value: 'React Context provides a way to pass data through the component tree without having to pass props down manually at every level.' }]);


    // ---------------- GO ROADMAP ----------------
    console.log('Seeding Go...');

    // Module 1: Basics
    const goMod1 = await Module.create({ languageId: 'go', title: 'Module 1: Basics', orderIndex: 1 });
    const goTop1_1 = await Topic.create({ moduleId: goMod1._id, slug: 'go-hello', title: 'Hello World', isPremium: false });
    await createContent(goTop1_1._id, [
        { type: 'code', value: 'package main\nimport "fmt"\n\nfunc main() {\n  fmt.Println("Hello World!")\n}' }
    ]);

    // Module 2: Types
    const goMod2 = await Module.create({ languageId: 'go', title: 'Module 2: Variables & Types', orderIndex: 2 });
    const goTop2_1 = await Topic.create({ moduleId: goMod2._id, slug: 'go-vars', title: 'Variables', isPremium: false });
    await createContent(goTop2_1._id, [{ type: 'code', value: 'var i int\nvar f float64\nvar b bool\nvar s string' }]);

    // Module 3: Control Flow
    const goMod3 = await Module.create({ languageId: 'go', title: 'Module 3: Control Structures', orderIndex: 3 });
    const goTop3_1 = await Topic.create({ moduleId: goMod3._id, slug: 'go-for', title: 'For Loops', isPremium: true });
    await createContent(goTop3_1._id, [{ type: 'paragraph', value: 'Go has only one looping construct, the for loop.' }, { type: 'code', value: 'for i := 0; i < 5; i++ {\n  fmt.Println(i)\n}' }]);

    // Module 4: Data Structures
    const goMod4 = await Module.create({ languageId: 'go', title: 'Module 4: Arrays & Slices', orderIndex: 4 });
    const goTop4_1 = await Topic.create({ moduleId: goMod4._id, slug: 'go-slices', title: 'Slices', isPremium: true });
    await createContent(goTop4_1._id, [{ type: 'paragraph', value: 'Slices are a key data type in Go, giving a more powerful interface to sequences than arrays.' }]);

    // Module 5: Concurrency
    const goMod5 = await Module.create({ languageId: 'go', title: 'Module 5: Concurrency', orderIndex: 5 });
    const goTop5_1 = await Topic.create({ moduleId: goMod5._id, slug: 'go-goroutines', title: 'Goroutines', isPremium: true });
    await createContent(goTop5_1._id, [{ type: 'paragraph', value: 'A goroutine is a lightweight thread managed by the Go runtime.' }, { type: 'code', value: 'go f(x, y, z)' }]);

    console.log('Database seeded successfully! 🌱');

  } catch (err) {
    console.error('--- Seeding Failed ---');
    console.error(err);
  } finally {
    mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
};

seedDB();