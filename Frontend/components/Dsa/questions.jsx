import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../../src/api.js";

export default function Questions() {
  const [questions, setquestions] = useState([]);

  const [completed, setcompleted] = useState([]);
  const [search, setSearch] = useState("");
  const { id } = useParams();
  const filteredquestions = questions.filter((question) =>
    question.question_name.toLowerCase().includes(search.toLowerCase())
  );
  const [topic,setTopic] = useState("");
  const getInfo = async () => {
    try {
      const { data}  = await api.get('/api/getInfo',{
        params:{id}
      });
      if (data.success) {
        const newdata = data.completed_data ||[];
        setcompleted(newdata);
        
      }
      else{
          setcompleted(Array(questions.length).fill(false));
         
         }
    } catch (error) {
      console.log(error);
    }
  }
  const getquestions = async () => {
    try {
      const { data } = await api.get(`/api/getquestions/${id}`);
      if (data.success) {
        setquestions(data.questions);
        
      }
      else {
        alert('error from server to fetch questions');
        
      }
      setTopic(data.topic||"");
    }
    catch (error) {
      console.log(error);

    }
  }

 const handlecheckbox = async (idx,title) => {
    const question = questions[idx];
    const existingProgress = completed.find(
        (item) => String(item.problemId) === String(question._id)
    );

    const previousValue = existingProgress?.completed ?? false;
    const newValue = !previousValue;

    const newcompleted = existingProgress
        ? completed.map((item) =>
            String(item.problemId) === String(question._id)
                ? { ...item, completed: newValue }
                : item
        )
        : [
            ...completed,
            {
                problemId: question._id,
                completed: newValue
            }
        ];

    setcompleted(newcompleted);

    try {
        const { data } = await api.put('/api/postcheck', {
            completed: newValue,
            problemId: question._id,
            topicId: id,
            topicName: title
        });

        if (!data.success) {
            alert(data.message);
        }
    } catch (error) {
        console.log(error);
    }
};

  useEffect(() => {
    getquestions();
  }, [])
  
  useEffect(() => {
    if (questions.length > 0) {
      getInfo();
    }
  }, [questions])
  return (
    <div className="flex min-h-screen w-full justify-center bg-slate-100 p-6">
      <div className="w-full max-w-6xl rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
        <div className="mb-6 flex flex-col items-center justify-center gap-3 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">{topic}</h1>
          <h2 className="text-sm font-medium text-slate-600">
            Go back to Topics{" "}
            <a
              href="/dsa"
              className="font-semibold text-blue-400  decoration-indigo-300 underline-offset-4 transition-colors hover:text-indigo-800"
            >
              Click here 
            </a>
          </h2>
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            {completed.filter((val) => val.completed === true).length} completed / {questions.length} questions
          </span>
          <input type="text" placeholder="Search questions" className="rounded-xl border border-slate-200 bg-slate-200 px-6 py-4 text-slate-800 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md cursor-pointer w-full"
            value={search} onChange={(e) => { setSearch(e.target.value); }}
          />
        </div>
      
<div className="flex justify-center">
  <div className="w-full space-y-6">

    {!filteredquestions.length ? (
      <div className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-6 py-8 shadow-sm">
        <div className="flex flex-col items-center gap-2 text-center text-slate-600">
          <span className="text-lg font-semibold text-slate-700">
            No questions found
          </span>
          <span className="text-sm text-slate-500">
            Try a different keyword or clear the search
          </span>
        </div>
      </div>
    ) : (
      ["Easy", "Medium", "Hard"].map((difficulty) => {
        const difficultyQuestions = filteredquestions.filter(
          (question) =>
            question.difficulty?.toLowerCase() === difficulty.toLowerCase()
        );

        if (difficultyQuestions.length === 0) return null;

        return (
          <div key={difficulty} className="w-full">
            <h2
              className={`mb-3 border-b pb-2 text-xl font-bold ${
                difficulty === "Easy"
                  ? "border-green-200 text-green-600"
                  : difficulty === "Medium"
                  ? "border-yellow-200 text-yellow-600"
                  : "border-red-200 text-red-600"
              }`}
            >
              {difficulty}
              <span className="ml-2 text-sm font-medium text-slate-400">
                ({difficultyQuestions.length})
              </span>
            </h2>
            <ul className="space-y-3">
              {difficultyQuestions.map((val) => {
                const index = questions.findIndex(
                  (question) => question._id === val._id
                );

                const isCompleted =
                  completed.find(
                    (item) =>
                      String(item.problemId) === String(val._id)
                  )?.completed ?? false;

                return (
                  <li
                    key={val._id}
                    className={`flex min-h-14 items-center rounded-xl border border-slate-200 px-6 py-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md ${
                      isCompleted
                        ? "bg-slate-100 text-slate-400"
                        : "bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                 
                    <input
                      type="checkbox"
                      className="size-4 cursor-pointer"
                      onChange={() => handlecheckbox(index, topic)}
                      checked={isCompleted}
                    />

                   
                    <span
                      className={`pl-2 font-medium ${
                        isCompleted ? "line-through" : ""
                      }`}
                    >
                      {val.question_name}
                    </span>

                    
                    <span className="ml-auto flex items-center gap-x-5">
                      <img
                        src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7hbbrG7rx5w70l42Vus43atnJklF76lnkEli5UQghcg&s=10"
                        alt="YouTube"
                        className="h-6 w-8 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(
                            val.yt,
                            "_blank",
                            "noopener,noreferrer"
                          );
                        }}
                      />

                      <img
                        src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9N94k3mJhu-7T6ZVegcrOF9VNMAYfVh-WGodGFmBBww&s=10"
                        alt="LeetCode"
                        className="h-6 w-8 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(
                            val.leetcode,
                            "_blank",
                            "noopener,noreferrer"
                          );
                        }}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })
    )}
  </div>
</div>


      </div>
    </div>
  )
}