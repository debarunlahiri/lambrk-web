"""Refresh read-only Java snapshots and codebook sections from the DSA folder.

Only reads Java source; never compiles or runs the examples.
"""
from pathlib import Path
import argparse
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[2]
CATALOG = [
    ('Main.java', 'dsa-playground', 'Algorithms in practice', 'Fourteen practical algorithms, from login streaks and route planning to caching and autocomplete.'),
    ('DsaPatternsGuide.java', 'dsa-patterns', '20 DSA patterns', 'Recognize the right pattern, understand its invariant, and compare easy, medium, and hard implementations.'),
    ('HackerRankStylePrep.java', 'coding-assessments', 'Coding assessment basics', 'Forty input/output problems covering arrays, strings, numbers, collections, and assessment formatting.'),
    ('HackerRankMediumPrep.java', 'coding-assessments-medium', 'Medium coding assessments', 'Forty-five problems covering windows, dynamic programming, trees, graphs, monotonic stacks, and design.'),
    ('WitchDsaStreamPrep.java', 'java-dsa-streams', 'Java DSA & streams', 'Forty DSA questions, stream pipelines, and interview follow-ups, using the original Java examples.'),
    ('WitchJava21Prep.java', 'modern-java', 'Modern Java through code', 'Records, pattern matching, sequenced collections, virtual threads, and modern Java coding examples.'),
]

def clean_comment(line):
    line = re.sub(r'^\s*(?://|/\*\*?|\*)\s?', '', line).strip()
    return line.removesuffix('*/').strip()

def comment_notes(lines):
    paragraphs = []
    current = ''
    for line in lines:
        if not line.strip().startswith(('//', '/*', '*')):
            if current:
                paragraphs.append(current)
                current = ''
            continue
        text = clean_comment(line)
        if not text or re.fullmatch(r'[-=_\s\d]+', text):
            if current:
                paragraphs.append(current)
                current = ''
            continue
        if re.match(r'^(Input|Output|Example|Sample|Idea|Time|Space|WHEN|TEMPLATE|EASY|MEDIUM|HARD|Q\d|M\d|P\d|S\d|Interviewer|Why|Follow|->|\d+\.)', text) and current:
            paragraphs.append(current)
            current = ''
        current += (' ' if current else '') + text
    if current:
        paragraphs.append(current)
    return paragraphs

def explanation(line):
    text = line.strip()
    if not text or text.startswith(('//', '*', '/*', 'import ', 'package ', '@')) or text in ('{', '}', '};', ');', '});'):
        return None
    # Preserve specific author commentary before adding a language-level reading aid.
    if '//' in text:
        comment = text.split('//', 1)[1].strip()
        if comment and not re.fullmatch(r'[-=\d ]+', comment):
            return comment
    if re.search(r'\b(class|record|interface|enum)\s+\w+', text):
        return 'Defines a data type used by this example. Its fields represent the state carried between operations.'
    if not text.startswith(('if ', 'for ', 'while ', 'else ', 'switch ', 'try ')) and re.match(r'(public |private |protected )?(static )?(final )?[\w<>?,\[\] .]+\s+\w+\([^;]*\).*\{', text):
        return 'Starts this method. Read its parameters as the input contract and its return type as the result contract.'
    if text.startswith('return '):
        return 'Returns the shown expression to the caller. This ends the current method invocation, so later statements in that invocation do not run.'
    if text.startswith('throw '):
        return 'Rejects this state by throwing the shown exception rather than continuing with an invalid result.'
    if 'System.out.' in text or re.match(r'print\(', text):
        return 'Writes the result or demonstration label to standard output. Assessment answers must match the required output exactly.'
    if text.startswith('for ('):
        return 'Repeats the body for the elements or index range in this loop header. Track which variables change after each iteration.'
    if text.startswith('while ('):
        return 'Repeats while this condition remains true. Check how the body changes the condition so the loop eventually ends.'
    if text.startswith(('if (', '} else if (', 'else if (')):
        return 'Tests the displayed condition and takes this branch only when it is true. Compare the boundary operators carefully.'
    if 'continue;' in text:
        return 'Skips the rest of this iteration and advances to the next iteration of the enclosing loop.'
    if 'break;' in text:
        return 'Exits the enclosing loop or switch at this point.'
    if re.search(r'\.filter\(', text):
        return 'Keeps only elements that satisfy this predicate. Other elements do not reach the next pipeline stage.'
    if re.search(r'\.(map|mapToInt|mapToLong|mapToObj|flatMap)\(', text):
        return 'Transforms the current stream elements into the values needed by the next stage. flatMap also flattens nested streams.'
    if '.sorted(' in text:
        return 'Orders stream elements using the displayed ordering. Sorting usually introduces O(n log n) work.'
    if '.collect(' in text:
        return 'Runs the pipeline and combines its elements using this collector; inspect grouping keys, merge behavior, and result type.'
    if '.computeIfAbsent(' in text:
        return 'Looks up this key and creates its initial mapped value only when absent, then uses the resulting value.'
    if '.getOrDefault(' in text:
        return 'Reads an existing mapped value or uses the explicit default, avoiding a missing-key special case.'
    if re.search(r'\bnew (HashMap|HashSet|LinkedHashMap|LinkedHashSet)', text):
        return 'Creates lookup state for previously seen values or counts. Linked variants also preserve an iteration order.'
    if 'new PriorityQueue' in text:
        return 'Creates a heap. The comparator determines which element is removed first; do not assume iteration over the heap is sorted.'
    if re.search(r'Arrays\.sort|Collections\.sort', text):
        return 'Sorts the supplied array or list in place. Notice whether the caller first made a copy.'
    if '.poll(' in text or '.pop(' in text:
        return 'Removes the next pending item. The chosen queue, stack, or heap determines the processing order.'
    if '.push(' in text or '.offer(' in text or '.add(' in text:
        return 'Adds the shown value to the result or work collection. Check whether the collection preserves order or suppresses duplicates.'
    if '.put(' in text or '.merge(' in text:
        return 'Records or updates this key-value association so later steps can reuse the stored information.'
    if re.search(r'\bMath\.(max|min)\(', text):
        return 'Keeps the better candidate according to the displayed minimum or maximum comparison.'
    if re.search(r'\bsc\.next|\bscanner\.next', text):
        return 'Consumes the next input token or line. The selected reader method determines whether whitespace is skipped or retained.'
    if re.search(r'\b(dp|memo)\[', text):
        return 'Reads or updates a subproblem result. Identify what each index means before using this recurrence.'
    if re.search(r'\b(left|right|lo|hi|low|high)\s*(?:[+\-]=|=|\+\+|--)', text):
        return 'Updates a search or window boundary. The next iteration must still preserve the ordering or window invariant.'
    if '.remove(' in text:
        return 'Removes this entry from the current state. In backtracking, this commonly undoes a choice before exploring a sibling branch.'
    if re.search(r'\b\w+(?:\[.*?\])?\s*(?:=|\+=|-=|\*=|/=|\+\+|--)', text):
        return 'Stores the shown expression in the named variable or array cell. Carry this new value into the next statement when tracing by hand.'
    return 'Applies the displayed operation using the current local state. Follow its arguments and any helper definition in the surrounding source.'

def boundaries(filename, lines):
    found = []
    for i, line in enumerate(lines):
        title = None
        if filename == 'Main.java':
            match = re.match(r'    // -+ (\d+)\s*$', line)
            names = ['Longest consecutive sequence', 'A* pathfinding', 'Dijkstra shortest paths', 'Two Sum', 'Sliding window', 'Binary search', 'Merge intervals', 'Topological sort', 'Union-Find', 'LRU cache', 'Top-K frequency', '0/1 knapsack', 'Trie autocomplete', 'Merge K sorted lists']
            if match:
                title = f'{match[1]}. {names[int(match[1])-1]}'
        else:
            pattern = {
                'DsaPatternsGuide.java': r'    // (PATTERN \d+\s*:.*|STEP 0\s*:.*|COMMON MISTAKES.*|DEMO RUNNER.*)',
                'HackerRankStylePrep.java': r'    // (P\d+\. .+|FAST INPUT.*|PRACTICE RUNNER.*)',
                'HackerRankMediumPrep.java': r'    // (M\d+\. .+|PRACTICE RUNNER.*)',
                'WitchDsaStreamPrep.java': r'    // (Q\d+\. .+|PART [23]\s*:.*)|        // (S\d+\. .+)',
                'WitchJava21Prep.java': r'    // (\d+\. .+)',
            }[filename]
            match = re.match(pattern, line)
            if match:
                title = next(group for group in match.groups() if group)
        if title:
            found.append((i, title))
    return [(0, 'Source setup and shared context')] + found

def build(source):
    destination = ROOT / 'public/docs/source'
    destination.mkdir(parents=True, exist_ok=True)
    all_guides = []
    for filename, slug, title, description in CATALOG:
        original = source / filename
        text = original.read_text()
        lines = text.splitlines()
        shutil.copyfile(original, destination / filename)
        starts = boundaries(filename, lines)
        sections = []
        for index, (start, heading) in enumerate(starts):
            end = starts[index + 1][0] if index + 1 < len(starts) else len(lines)
            chunk = lines[start:end]
            notes = comment_notes(chunk)
            steps = []
            # Explain every executable line, including nested helper classes and runners.
            for offset, line in enumerate(chunk):
                note = explanation(line)
                if note:
                    steps.append({'lines': str(start + offset + 1), 'statement': line.strip(), 'explanation': note})
            section = {
                'id': f'section-{index + 1}',
                'title': heading,
                'paragraphs': ['Read the original example together with its author notes. The numbered reading aids explain line-level operations; the author notes and pattern explanation describe the algorithm. Shared imports, data types, and helpers remain in this codebook or in the complete source download.'],
                'notes': notes,
                'bullets': [note for _, keywords, note in json.loads((ROOT / 'docs/dsa-notes.json').read_text()) if any(keyword in heading.lower() for keyword in keywords)],
                'code': {'language': 'java', 'filename': filename, 'value': '\n'.join(chunk), 'startLine': start + 1},
                'walkthrough': steps,
            }
            sections.append(section)
        guide = {
            'slug': slug, 'title': title, 'category': 'Coding & DSA', 'description': description,
            'prerequisites': 'Read the DSA study guide first. These are excerpts from a complete source file and can depend on helpers in other sections. Java 21 is required for the modern Java file; follow the source-specific notes for the others.',
            'image': '/docs/dsa.svg',
            'imageAlt': 'Understand a problem, trace an algorithm, inspect its code, and check edge cases.',
            'caption': 'Explain the input contract, follow changes in state, and check the result against the original problem.',
            'source': {'filename': filename, 'lineCount': len(lines), 'downloadHref': f'/docs/source/{filename}'},
            'sections': sections,
            'resources': [{'title': 'Java learning paths', 'href': 'https://dev.java/learn/'}],
        }
        (ROOT / 'docs/codebooks' / f'{slug}.json').write_text(json.dumps(guide, indent=2, ensure_ascii=False) + '\n')
        all_guides.append((filename, len(sections), len(lines)))
    return all_guides

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    args = parser.parse_args()
    for filename, sections, lines in build(args.source):
        print(f'{filename}: {sections} sections, {lines} source lines')
