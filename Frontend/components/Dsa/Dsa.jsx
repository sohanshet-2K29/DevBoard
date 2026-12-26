import React ,{useState , useEffect} from "react";
import {useNavigate} from "react-router-dom";
import api from "../../src/api.js";
export default function Dsa() {
  
const [title, settitle] = useState([]);
const [progress, setProgress] = useState([]);
const [count, setCount] = useState([{}]);
const navigate = useNavigate();
const getData = async () => {
  try {
    const {data} = await api.get('/api/completedinfo');
    if(data.success){
    setProgress(data.docs);
    }
    else{
      console.log(data.message);
    }
   
  } catch (error) {
      console.log(error);
  }
}
const getDsa = async () => {
try {
    const {data} = await api.get('/api/gettitle');

    if(data.success){
       settitle(data.title); 
    }

    else{
        alert(data.message);
    }
    
}
catch (error) {
    console.log(error);
    
}
}
const getcount = async () => {
  try {
      const {data} = await api.get('/api/getcount');
      if(data.success){
          setCount(data.totalCount);
      }
    }
    catch(err){
      console.log(err);
    }
  }
  const totalQuestions = count.reduce((acc, item) => acc + (item.count || 0), 0);
  const totalCompleted = progress.reduce((acc, item) => acc + (item.count || 0), 0);
useEffect(()=>{
getDsa();
getData();
getcount();
},[])
    return(
   <div className="flex min-h-screen  w-full  justify-center bg-slate-100 p-6">
    <div className="w-full max-w-6xl rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
      <div className="mb-6 flex flex-col items-center justify-center gap-3 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">DSA Problems </h1>
       
<div className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">

  <div className="flex items-center justify-between gap-3">
    <p className="text-sm text-slate-600">
    Progress:{" "}
      <span className="font-semibold text-md text-green-700">
        {totalCompleted} 
      </span>
      <span className="text-slate-600"> / {totalQuestions}</span>
    </p>

    <span className="text-sm font-semibold text-indigo-600">
      {totalQuestions > 0
        ? Math.round((totalCompleted / totalQuestions) * 100)
        : 0}%
    </span>
  </div>

  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
    <div
      className="h-full rounded-full bg-indigo-500 transition-all duration-500 ease-out"
      style={{
        width: `${
          totalQuestions > 0
            ? Math.min((totalCompleted / totalQuestions) * 100, 100)
            : 0
        }%`,
      }}
    />
  </div>

</div>


        
        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          {title.length} items
        </span>
      </div>
      <div className="flex justify-center hover:cursor-pointer" >
        <ul className="grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
  { title.map((t) => {
    const topicProgress = progress.find(
      (p) => String(p.topic_id) === String(t.topic_id)
    );
    const topiccount = count.find(
      (c) => String(c.topic_name) === String(t.topic)
    );
    const completedCount = Number(topicProgress?.count ?? 0);
    const totalCount = Number(topiccount?.count ?? 0);
    const completionPercent = totalCount > 0
      ? Math.min(100, Math.round((completedCount / totalCount) * 100))
      : 0;
   
    return (
      <li
        key={t.topic_id}
        className="group flex min-h-28 items-center justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-white via-white to-indigo-50 px-5 py-4 text-slate-700 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/70 cursor-pointer"
        onClick={() => navigate(`/dsa/questions/${t.topic_id}`)}
      >
        <span className="text-left text-base font-semibold tracking-tight text-slate-800 transition group-hover:text-indigo-700">
          {t.topic}
        </span>
        <span className="flex shrink-0 flex-col items-center gap-1.5">
          <span
            role="progressbar"
            aria-label={`${completionPercent}% completed`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completionPercent}
            className="flex h-14 w-14 items-center justify-center rounded-full p-0.75 text-indigo-700 shadow-sm"
            style={{ background: `conic-gradient(#4f46e5 ${completionPercent}%, #e2e8f0 ${completionPercent}%)` }}
          >
            <span className="flex h-full w-full items-center justify-center rounded-full bg-white text-sm font-bold">
              {completionPercent}%
            </span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            {completedCount} of {totalCount} done
          </span>
        </span>
      </li>
    );
  })}
</ul>
      </div>
    </div>
   </div>

    )

}