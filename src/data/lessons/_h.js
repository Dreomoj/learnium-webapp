// helper shared by lesson files: T(id, objectives, vocab, teach, examples, activity, [[q,a]...], note)
export const mk = (cls, sub) => (...rows) => Object.fromEntries(rows.map(([id, objectives, vocab, teach, examples, activity, quiz, note]) => [`${cls}/${sub}/${id}`, { objectives, vocab, teach, examples, activity, quiz: quiz.map(([q, a]) => ({ q, a })), note }]));
