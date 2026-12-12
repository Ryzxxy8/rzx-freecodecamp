import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync("app.js", "utf8");
const progressKey = "rzx-freecodecamp-dashboard-v1";
const themeKey = "rzx-freecodecamp-theme-v1";
const courses = ["html", "css", "javascript", "python"];

class Element {
  constructor(dataset = {}) {
    this.dataset = dataset; this.attributes = {}; this.style = {}; this.children = [];
    this.listeners = {}; this.textContent = ""; this.checked = false; this.disabled = false;
    this.parentElement = null;
    this.classList = {
      values: new Set(),
      toggle: (key, force) => {
        const on = force === undefined ? !this.classList.values.has(key) : force;
        if (on) this.classList.values.add(key); else this.classList.values.delete(key);
        return on;
      },
      contains: key => this.classList.values.has(key)
    };
  }
  setAttribute(k,v) { this.attributes[k] = String(v); }
  getAttribute(k) { return this.attributes[k] ?? null; }
  addEventListener(k,fn) { (this.listeners[k] ??= []).push(fn); }
  click(k="click") { for (const fn of this.listeners[k] ?? []) fn({target:this}); }
  querySelector(s) { return this.parts?.[s] ?? null; }
  replaceChildren(...items) { this.children = [...items]; }
  append(item) { this.children.push(item); }
}

function boot({state,theme,failProgress=false,failTheme=false,omit}={}) {
  const ids = ["liveClock","themeButton","goalButton","goalStatus","streakText","overallPercent",
    "completedLessons","overallProgress","coursesInProgress","activityList","messageButton",
    "countButton","resetButton","clickCount","message"];
  const elements = new Map(ids.map(id=>["#"+id,new Element()]));
  if (omit) elements.delete(omit);
  const cards = new Map(courses.map(course=>{
    const card=new Element({course});
    card.parts={"[data-progress-label]":new Element(),"[data-percent]":new Element(),"[data-progress]":new Element()};
    return [course,card];
  }));
  const lessons=[];
  for(const course of courses) for(let n=1;n<=5;n++){
    const input=new Element({lesson:course+"-"+n});
    input.parentElement=new Element(); input.parentElement.textContent=course+" lesson "+n;
    lessons.push(input);
  }
  const data=new Map();
  if(state!==undefined)data.set(progressKey,state);
  if(theme!==undefined)data.set(themeKey,theme);
  const localStorage={
    getItem:k=>data.has(k)?data.get(k):null,
    setItem(k,v){
      if(k===progressKey&&failProgress)throw Error("blocked");
      if(k===themeKey&&failTheme)throw Error("blocked");
      data.set(k,String(v));
    }
  };
  const document={
    body:new Element(),
    querySelector(s){
      if(s.startsWith('[data-course="'))return cards.get(s.slice(14,-2))??null;
      return elements.get(s)??null;
    },
    querySelectorAll:s=>s==="[data-lesson]"?lessons:[],
    createElement:()=>new Element()
  };
  vm.runInNewContext(source,{document,localStorage,Date,Set,Array,Number,String,JSON,Math,Object,
    setInterval:()=>1},{filename:"app.js"});
  return {elements,lessons,data,document};
}
const saved=env=>JSON.parse(env.data.get(progressKey)??"null");

{
 const env=boot({state:JSON.stringify({completed:["html-1","html-1","fake",7,"python-2"],
  activity:[{title:"Good",at:"2026-12-01T10:00:00Z"},[],{title:"Bad",at:"not-date"}],
  goalDates:["2026-12-01","2026-02-30","2026-12-01"]})});
 assert.equal(env.elements.get("#completedLessons").textContent,"2 / 20");
 assert.equal(env.elements.get("#overallPercent").textContent,"10%");
 assert.equal(env.lessons[0].checked,true);
 assert.equal(env.lessons[1].checked,false);
 assert.equal(env.elements.get("#activityList").children.length,1);
}
{
 const env=boot();
 env.lessons[0].checked=true; env.lessons[0].click("change");
 assert.equal(env.elements.get("#completedLessons").textContent,"1 / 20");
 assert.equal(saved(env).completed[0],"html-1");
 env.lessons[0].checked=false; env.lessons[0].click("change");
 assert.equal(env.elements.get("#completedLessons").textContent,"0 / 20");
 assert.equal(saved(env).activity.length,2);
}
{
 const env=boot({failProgress:true});
 env.lessons[0].checked=true; env.lessons[0].click("change");
 assert.equal(env.elements.get("#completedLessons").textContent,"0 / 20");
 assert.equal(env.lessons[0].checked,false);
 assert.match(env.elements.get("#message").textContent,/Could not save progress/);
}
{
 const env=boot({theme:"light"});
 assert.equal(env.document.body.classList.contains("light-mode"),true);
 env.elements.get("#themeButton").click();
 assert.equal(env.document.body.classList.contains("light-mode"),false);
 assert.equal(env.data.get(themeKey),"dark");
}
{
 const env=boot({failTheme:true});
 env.elements.get("#themeButton").click();
 assert.equal(env.document.body.classList.contains("light-mode"),false);
 assert.match(env.elements.get("#message").textContent,/Could not save your theme/);
}
{
 const env=boot();
 env.elements.get("#goalButton").click();
 assert.equal(env.elements.get("#goalButton").disabled,true);
 assert.equal(saved(env).goalDates.length,1);
 assert.match(env.elements.get("#streakText").textContent,/1 day/);
}
{
 const env=boot({omit:"#overallProgress"});
 assert.match(env.elements.get("#message").textContent,/could not start/i);
 assert.equal(env.lessons[0].listeners.change,undefined);
}
console.log("Dashboard runtime tests passed.");
console.log("- persisted data validation and duplicate filtering");
console.log("- lesson completion, reopening and progress rendering");
console.log("- LocalStorage failure rollback");
console.log("- theme restoration, persistence and failure rollback");
console.log("- daily goal check-in and streak");
console.log("- safe initialization with missing markup");
