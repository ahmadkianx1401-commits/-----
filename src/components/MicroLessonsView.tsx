import React, { useState } from 'react';
import { UserAccount, MicroLesson, MicroQuestion } from '../types';
import { BookOpen, HelpCircle, Plus, Send, CheckCircle2, AlertCircle, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock DB
let mockLessons: MicroLesson[] = [
  { id: 'ml_1', title: 'مقدمه‌ای بر فیزیک نیوتنی', content: 'در این درسنامه کوتاه به بررسی قانون اول نیوتن می‌پردازیم. طبق این قانون، هر جسمی که در حال سکون یا حرکت یکنواخت است،... (متن درسنامه)', courseSubject: 'علوم', targetGrade: '9', createdAt: new Date().toISOString(), creatorName: 'استاد احمد نجفی', creatorId: 'mock_teacher_1' }
];

let mockQuestions: MicroQuestion[] = [
  { id: 'mq_1', title: 'سوال چالشی روز', text: 'اگر ضریب اصطکاک صفر باشد، آیا ماشین متوقف می‌شود؟', type: 'multiple-choice', options: ['بله با ترمز', 'خیر، تا ابد ادامه می‌دهد', 'بستگی به جرم دارد', 'بستگی به شتاب دارد'], correctOption: 1, pointsReward: 150, createdAt: new Date().toISOString(), creatorName: 'مسعودی', targetGrade: '9', answeredBy: [] }
];

interface MicroLessonsViewProps {
  currentUser: UserAccount;
  onPointsEarned?: (amount: number) => void;
}

export default function MicroLessonsView({ currentUser, onPointsEarned }: MicroLessonsViewProps) {
  const [activeTab, setActiveTab] = useState<'lessons' | 'questions'>('lessons');
  const [lessons, setLessons] = useState<MicroLesson[]>(mockLessons);
  const [questions, setQuestions] = useState<MicroQuestion[]>(mockQuestions);
  
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);
  const [newLesson, setNewLesson] = useState({ title: '', content: '', grade: '7' as any });

  const [isCreatingQuestion, setIsCreatingQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState({ title: '', text: '', options: ['', '', '', ''], correctOption: 0, points: 50, grade: '7' as any });

  const isTeacher = currentUser.role === 'teacher' || currentUser.role === 'admin' || currentUser.role === 'principal';

  // Filter based on student grade if student
  const filteredLessons = isTeacher ? lessons : lessons.filter(l => l.targetGrade === currentUser.grade || l.targetGrade === 'all');
  const filteredQuestions = isTeacher ? questions : questions.filter(q => q.targetGrade === currentUser.grade || q.targetGrade === 'all');

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, 'correct' | 'wrong'>>({});

  const handleCreateLesson = () => {
    if (!newLesson.title || !newLesson.content) return;
    const item: MicroLesson = {
      id: `ml_${Date.now()}`,
      title: newLesson.title,
      content: newLesson.content,
      courseSubject: currentUser.subject || 'عمومی',
      targetGrade: newLesson.grade,
      createdAt: new Date().toISOString(),
      creatorName: currentUser.name,
      creatorId: currentUser.id
    };
    mockLessons.push(item);
    setLessons([...mockLessons]);
    setIsCreatingLesson(false);
    setNewLesson({ title: '', content: '', grade: '7' });
  };

  const handleCreateQuestion = () => {
    if (!newQuestion.title || !newQuestion.text || newQuestion.options.some(o => !o)) return;
    const item: MicroQuestion = {
      id: `mq_${Date.now()}`,
      title: newQuestion.title,
      text: newQuestion.text,
      type: 'multiple-choice',
      options: newQuestion.options,
      correctOption: newQuestion.correctOption,
      pointsReward: newQuestion.points,
      createdAt: new Date().toISOString(),
      creatorName: currentUser.name,
      targetGrade: newQuestion.grade,
      answeredBy: []
    };
    mockQuestions.push(item);
    setQuestions([...mockQuestions]);
    setIsCreatingQuestion(false);
    setNewQuestion({ title: '', text: '', options: ['', '', '', ''], correctOption: 0, points: 50, grade: '7' });
  };

  const submitAnswer = (q: MicroQuestion) => {
    const chosenIndex = selectedAnswers[q.id];
    if (chosenIndex === undefined) return;
    
    if (chosenIndex === q.correctOption) {
      setFeedback(prev => ({ ...prev, [q.id]: 'correct' }));
      // Reward
      if (!q.answeredBy?.includes(currentUser.id)) {
        q.answeredBy = [...(q.answeredBy||[]), currentUser.id];
        if(onPointsEarned) onPointsEarned(q.pointsReward);
      }
    } else {
      setFeedback(prev => ({ ...prev, [q.id]: 'wrong' }));
    }
    setQuestions([...mockQuestions]); // trigger re-render
  };

  return (
    <div className="w-full flex-col flex" dir="rtl">
      
      {/* Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white mb-8 shadow-xl relative overflow-hidden flex justify-between items-center border border-slate-700">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-indigo-500/10 blur-3xl rounded-full" />
        <div className="z-10">
          <h2 className="text-xl font-black flex items-center gap-2 mb-1 text-indigo-300">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            خرده‌درس‌ها و کپسول‌های یادگیری روزانه
          </h2>
          <p className="text-[11px] text-slate-400 max-w-xl leading-relaxed font-medium">
            {isTeacher 
              ? 'همکار گرامی، در این بخش می‌توانید درسنامه‌های کوتاه (میکرو‌لرنینگ) و سوالات روزانه دارای امتیاز برای دانش‌آموزان پایه‌های مختلف درج کنید. دانش آموزان با حل سوالات شما امتیاز می‌گیرند.'
              : 'دانش‌آموز عزیز، درسنامه‌های کوتاه معلمان را بخوانید و با پاسخ به سوالات روزانه آنها سریعاً امتیاز کسب کنید و سرمایه خود را برای فروشگاه افزایش دهید!'}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-200/60 p-1 rounded-2xl mb-6 w-max border border-slate-300/40">
        <button
          onClick={() => setActiveTab('lessons')}
          className={`px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'lessons' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-800 cursor-pointer'}`}
        >
          <BookOpen className="w-4 h-4" /> درسنامه‌های فشرده
        </button>
        <button
          onClick={() => setActiveTab('questions')}
          className={`px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'questions' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600 hover:text-slate-800 cursor-pointer'}`}
        >
          <HelpCircle className="w-4 h-4" /> سوالات روزانه (امتیازدار)
        </button>
      </div>

      <div className="flex-1">
        {activeTab === 'lessons' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {isTeacher && (
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-5 mb-6">
                {!isCreatingLesson ? (
                  <button onClick={() => setIsCreatingLesson(true)} className="flex items-center gap-2 text-indigo-600 font-bold text-sm hover:text-indigo-800 cursor-pointer w-full justify-center p-3 border-2 border-dashed border-indigo-200 rounded-2xl">
                    <Plus className="w-5 h-5" /> ایجاد درسنامه جدید
                  </button>
                ) : (
                  <div className="space-y-4">
                     <h3 className="text-sm font-black text-indigo-900 border-b border-indigo-100 pb-2">نوشتن محتوای جدید</h3>
                     <div className="flex gap-4">
                       <input 
                         type="text" placeholder="عنوان درسنامه (مثلا: قانون هس)" 
                         className="flex-1 bg-white border border-indigo-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                         value={newLesson.title} onChange={e => setNewLesson({...newLesson, title: e.target.value})}
                       />
                       <select 
                         className="bg-white border border-indigo-200 rounded-xl px-4 py-2 text-sm outline-none"
                         value={newLesson.grade} onChange={e => setNewLesson({...newLesson, grade: e.target.value as any})}
                       >
                         <option value="7">پایه هفتم</option><option value="8">پایه هشتم</option><option value="9">پایه نهم</option><option value="all">همه پایه‌ها</option>
                       </select>
                     </div>
                     <textarea 
                       placeholder="متن کامل درسنامه را اینجا بنویسید... (پشتیبانی از پاراگراف بندی)"
                       className="w-full bg-white border border-indigo-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[120px] resize-y"
                       value={newLesson.content} onChange={e => setNewLesson({...newLesson, content: e.target.value})}
                     />
                     <div className="flex gap-2 justify-end">
                       <button onClick={() => setIsCreatingLesson(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">انصراف</button>
                       <button onClick={handleCreateLesson} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors shadow-md shadow-indigo-200">
                         <Send className="w-4 h-4 ml-1" /> ارسال روی تابلوی اعلانات
                       </button>
                     </div>
                  </div>
                )}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredLessons.map(lesson => (
                <div key={lesson.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm relative group overflow-hidden">
                  <div className="absolute top-0 right-0 w-2 h-full bg-indigo-400 origin-top transform scale-y-100 opacity-20" />
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-extrabold text-slate-800 leading-tight text-base pl-8">{lesson.title}</h3>
                    <div className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg shrink-0 border border-indigo-100">
                      پایه {lesson.targetGrade === 'all' ? 'عمومی' : lesson.targetGrade}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-4 group-hover:line-clamp-none transition-all duration-300">
                    {lesson.content}
                  </p>
                  <div className="mt-5 pt-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400 font-medium font-sans">
                    <div className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> استاد {lesson.creatorName} ({lesson.courseSubject})</div>
                    <div>{new Date(lesson.createdAt).toLocaleDateString('fa-IR')}</div>
                  </div>
                </div>
              ))}
              {filteredLessons.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-500 font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  هیچ درسنامه‌ای برای پایه شما یافت نشد.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'questions' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
             {isTeacher && (
              <div className="bg-rose-50/50 border border-rose-100 rounded-3xl p-5 mb-6">
                {!isCreatingQuestion ? (
                  <button onClick={() => setIsCreatingQuestion(true)} className="flex items-center gap-2 text-rose-600 font-bold text-sm hover:text-rose-800 cursor-pointer w-full justify-center p-3 border-2 border-dashed border-rose-200 rounded-2xl">
                    <Plus className="w-5 h-5" /> طرح سوال امتیازی جدید
                  </button>
                ) : (
                  <div className="space-y-4">
                     <h3 className="text-sm font-black text-rose-900 border-b border-rose-100 pb-2 flex items-center gap-2">
                       <Coins className="w-4 h-4 text-yellow-600" /> ایجاد جایزه روزانه
                     </h3>
                     <div className="flex gap-4">
                       <input 
                         type="text" placeholder="مبحث سوال (مثلا: شیمی آلی)" 
                         className="flex-1 bg-white border border-rose-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                         value={newQuestion.title} onChange={e => setNewQuestion({...newQuestion, title: e.target.value})}
                       />
                       <select 
                         className="bg-white border border-rose-200 rounded-xl px-4 py-2 text-sm outline-none"
                         value={newQuestion.grade} onChange={e => setNewQuestion({...newQuestion, grade: e.target.value as any})}
                       >
                         <option value="7">پایه هفتم</option><option value="8">پایه هشتم</option><option value="9">پایه نهم</option><option value="all">همه پایه‌ها</option>
                       </select>
                       <div className="flex items-center gap-2 bg-white border border-rose-200 rounded-xl px-3 py-2 text-sm">
                         پاداش: <input type="number" className="w-16 flex-1 outline-none font-mono text-center font-bold text-rose-600" value={newQuestion.points} onChange={e => setNewQuestion({...newQuestion, points: Number(e.target.value)})} />
                       </div>
                     </div>
                     <textarea 
                       placeholder="صورت سوال را طرح کنید..."
                       className="w-full bg-white border border-rose-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 min-h-[80px]"
                       value={newQuestion.text} onChange={e => setNewQuestion({...newQuestion, text: e.target.value})}
                     />
                     <div className="grid grid-cols-2 gap-3 mt-2">
                       {newQuestion.options.map((opt, i) => (
                         <div key={i} className="flex items-center gap-2 bg-white rounded-xl border border-rose-200 px-3 py-2">
                            <input type="radio" name="opt_correct" checked={newQuestion.correctOption === i} onChange={() => setNewQuestion({...newQuestion, correctOption: i})} className="w-4 h-4 text-emerald-600 cursor-pointer" />
                            <input type="text" placeholder={`گزینه ${i+1}`} className="flex-1 outline-none text-sm bg-transparent" value={opt} onChange={e => {
                               const arr = [...newQuestion.options];
                               arr[i] = e.target.value;
                               setNewQuestion({...newQuestion, options: arr});
                            }}/>
                         </div>
                       ))}
                     </div>
                     <div className="flex gap-2 justify-end pt-2">
                       <button onClick={() => setIsCreatingQuestion(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">انصراف</button>
                       <button onClick={handleCreateQuestion} className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors shadow-md shadow-rose-200">
                         <Send className="w-4 h-4 ml-1" /> قرار دادن در پنل کاربری شاگردان
                       </button>
                     </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredQuestions.map(q => {
                 const alreadyAnsweredCorrect = q.answeredBy?.includes(currentUser.id);
                 const currentStatus = feedback[q.id];
                 
                 return (
                  <div key={q.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm relative flex flex-col">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold mb-1">{q.title} • {q.creatorName}</div>
                        <h3 className="font-bold text-slate-800 text-sm leading-relaxed">{q.text}</h3>
                      </div>
                      <div className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-lg text-xs font-black shrink-0 border border-yellow-200 flex items-center gap-1">
                        {q.pointsReward} <Coins className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 flex-1">
                      {q.options?.map((opt, i) => {
                        const isSelected = selectedAnswers[q.id] === i;
                        let btnClass = isSelected ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-600';
                        if (currentStatus === 'correct' && isSelected) btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                        if (currentStatus === 'wrong' && isSelected) btnClass = 'border-rose-500 bg-rose-50 text-rose-800 line-through';
                        
                        return (
                          <button 
                            key={i} 
                            disabled={alreadyAnsweredCorrect || currentStatus === 'correct' || isTeacher}
                            onClick={() => setSelectedAnswers(prev => ({ ...prev, [q.id]: i }))}
                            className={`w-full text-right p-3 rounded-xl border text-sm transition-all cursor-pointer ${btnClass}`}
                          >
                             {i+1}) {opt}
                          </button>
                        );
                      })}
                    </div>

                    {!isTeacher && !alreadyAnsweredCorrect && currentStatus !== 'correct' && (
                      <button 
                        disabled={selectedAnswers[q.id] === undefined}
                        onClick={() => submitAnswer(q)}
                        className={`mt-5 w-full py-2.5 rounded-xl text-xs font-black transition-all ${selectedAnswers[q.id] !== undefined ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-md shadow-indigo-200' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                      >
                         ثبت پاسخ و دریافت پاداش
                      </button>
                    )}

                    {alreadyAnsweredCorrect && (
                      <div className="mt-5 w-full py-2 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 text-center flex items-center justify-center gap-1.5 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4" /> پاسخ صحیح ذخیره شد
                      </div>
                    )}
                    {currentStatus === 'wrong' && !alreadyAnsweredCorrect && (
                      <div className="mt-5 w-full py-2 rounded-xl text-xs font-extrabold bg-rose-50 text-rose-700 text-center flex items-center justify-center gap-1.5 border border-rose-200">
                        <AlertCircle className="w-4 h-4" /> پاسخ نادرست، دوباره تلاش کنید
                      </div>
                    )}
                  </div>
                 )
              })}
              {filteredQuestions.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-500 font-bold bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                   هیچ سوال روزانه‌ای برای شما ثبت نشده است.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

    </div>
  );
}
