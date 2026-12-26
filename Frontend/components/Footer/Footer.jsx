import api from "../../src/api.js";
import React ,{useState,useEffect} from "react"; 
export default function Footer(){
    const [leetcode, setleetcode] = useState("/leetcode");
    const [linkedin, setlinkedin] = useState("/linkedin");
    const [github, setgithub] = useState("/github");

    const getD = async () => {
        try {
            const {data} = await api.get('/api/getuser');
        if(data.success){
            setleetcode(data.leetcode);
            setlinkedin(data.linkedin);
            setgithub(data.github);
        }
        else{
          alert(data.message);
        }
        } catch (error) {
            console.log(error);
        }
    }
    useEffect(() => {
        getD();
    }, []);
    return(
    <footer className="border-t border-white/10 bg-slate-950 px-5 py-8 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-sm font-black">D</span>
                    <h2 className="font-bold tracking-tight">DevBoard</h2>
                </div>
                <p className="mt-2 text-sm text-slate-400">Build. Learn. Grow.</p>
            </div>

            <nav aria-label="Developer profiles" className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                <span className="font-semibold text-slate-300">Find me on</span>
                <a className="text-slate-400 transition hover:text-white" href={github} target="_blank" rel="noopener noreferrer">GitHub</a>
                <a className="text-orange-300 transition hover:text-orange-200" href={leetcode} target="_blank" rel="noopener noreferrer">LeetCode</a>
                <a className="text-blue-300 transition hover:text-blue-200" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </nav>
        </div>
    </footer>


    )

    
}