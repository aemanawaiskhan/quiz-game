const question = document.getElementById("question");
const choices = Array.from(document.getElementsByClassName("choice-text"));
console.log(choices);
let currentQuestion={};
let acceptingAnswers=true;
let score= 0;
let questionCounter=0;
let availableQuestions=[];

let questions =[
    {
        question:"What does CPU stand for?",
        choice1:"Central Process Unit",
        choice2:"Central Processing Unit",
        choice3:"Computer Personal Unit",
        choice4:"Control Processing Unit",
        answer :"2"
    },
    {
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },
    {
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },
    {
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },{
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },{
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },{
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },{
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },
    {
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },
    {
        question:"Which of the following is an input device?",
        choice1:"Monitor",
        choice2:"Printer",
        choice3:"Keyboard",
        choice4:"Speaker",
    },
    
]

const CORRECT_BONUS=10;
const MAX_QUESTIONS=10;

startGame = () =>{
    questionCounter= 0;
    score = 0;
    availableQuestions=[...questions]
    console.log(availableQuestions)
    getNewQuestion();
};

getNewQuestion = () =>{
   questionCounter++;
   const questionIndex=Math.floor(Math.random()*availableQuestions.length);
   currentQuestion =availableQuestions[questionIndex];
   question.innerText=currentQuestion.question;
   choices.forEach(choice =>{
    const number=choice.dataset['number'];
    choice.innerText=currentQuestion['choice'+number];

   })
   availableQuestions.splice(questionIndex,1)
   acceptingAnswers=true
}
choices.forEach(choice =>{
    choice.addEventListener("click",e =>{
        if (!acceptingAnswers)return;
        acceptingAnswers=false;
        const selectedChoice= e.target;
        const selectedAnswer=selectedChoice.dataset["number"];
        console.log(selectedAnswer);
        getNewQuestion();
    })
})

startGame();
