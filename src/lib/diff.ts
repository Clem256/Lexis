import { createTwoFilesPatch } from 'diff';
import * as Diff2Html from 'diff2html';
import { ColorSchemeType } from 'diff2html/lib/types';

export type DiffViewMode = 'side-by-side' | 'line-by-line';

export function generateDiffHtml(
    originalText: string,
    modifiedText: string,
    viewMode: DiffViewMode = 'side-by-side',
    darkMode: boolean = false
): string {
    const patch = createTwoFilesPatch(
        'Original',
        'Edited',
        originalText,
        modifiedText,
        '',
        '',
        { context: 3 }
    );

    return Diff2Html.html(patch, {
        drawFileList: false,
        matching: 'lines',
        outputFormat: viewMode,
        colorScheme: darkMode ? ColorSchemeType.DARK : ColorSchemeType.LIGHT,
    });
}