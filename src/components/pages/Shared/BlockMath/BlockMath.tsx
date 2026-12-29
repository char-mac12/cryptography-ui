import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * A displayed formula, typeset with KaTeX. Formulas are written in the code,
 * never taken from user input, and KaTeX's "trust" stays off.
 */
function BlockMath({ math }: { math: string }) {
    const html = useMemo(
        () => katex.renderToString(math, { displayMode: true, throwOnError: false, trust: false }),
        [math],
    );
    return <div className="block-math" dangerouslySetInnerHTML={{ __html: html }} />;
}

export default BlockMath;
