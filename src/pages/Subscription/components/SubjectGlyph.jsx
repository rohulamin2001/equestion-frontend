import {
  Atom,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe2,
  Languages,
  Layers,
} from "lucide-react";

export default function SubjectGlyph({ name = "" }) {
  const lower = String(name).toLowerCase();

  if (/গণিত|math|geometry|জ্যামিতি|বীজগণিত/.test(lower)) {
    return <Calculator className="size-5" aria-hidden="true" />;
  }
  if (/রসায়ন|রসায়ন|chemistry/.test(lower)) {
    return <FlaskConical className="size-5" aria-hidden="true" />;
  }
  if (/পদার্থ|বিজ্ঞান|physics|science|জীববিজ্ঞান|biology/.test(lower)) {
    return <Atom className="size-5" aria-hidden="true" />;
  }
  if (/ইংরেজি|english/.test(lower)) {
    return <Languages className="size-5" aria-hidden="true" />;
  }
  if (/হিসাব|ফিন্যান্স|অর্থনীতি|ব্যবসায়|accounting|finance|economics/.test(lower)) {
    return <Layers className="size-5" aria-hidden="true" />;
  }
  if (/বাংলাদেশ|ইতিহাস|ভূগোল|সমাজ|ict|আইসিটি|bgs|geography|history/.test(lower)) {
    return <Globe2 className="size-5" aria-hidden="true" />;
  }

  return <BookOpen className="size-5" aria-hidden="true" />;
}
