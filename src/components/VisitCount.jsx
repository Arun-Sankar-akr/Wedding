import React, { useEffect, useState } from "react";
import { doc, setDoc, onSnapshot, increment } from "firebase/firestore";
import { db } from "../firebase.js";

const SEEN = "wedding-visit-counted";

export default function VisitCount() {
    const [count, setCount] = useState(null);

    useEffect(() => {
        if (!db) return;
        const ref = doc(db, "stats", "visits");
        const stop = onSnapshot(
            ref,
            (s) => setCount(s.data()?.count ?? null),
            (e) => console.error("Visit count read failed:", e.code)
        );

        // count once per browser tab session, so a refresh does not add again
        try {
            if (!sessionStorage.getItem(SEEN)) {
                sessionStorage.setItem(SEEN, "1");
                setDoc(ref, { count: increment(1) }, { merge: true }).catch((e) => {
                    sessionStorage.removeItem(SEEN);
                    console.error("Visit count save failed:", e.code);
                });
            }
        } catch { /* storage blocked: skip counting */ }

        return stop;
    }, []);

    if (count === null) return null;
    return <span className="visit-count"> · {count.toLocaleString("en-IN")} VISITS</span>;
}