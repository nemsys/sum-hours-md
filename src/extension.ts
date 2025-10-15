import * as vscode from 'vscode';

let statusBarItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext) {
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  context.subscriptions.push(statusBarItem);

  let disposable = vscode.commands.registerCommand('sum-hours-md.showTotalHours', () => {
    const editor = vscode.window.activeTextEditor;
    if (editor && isMarkdownDocument(editor.document)) {
      const totalHours = calculateTotalHours(editor.document.getText());
      statusBarItem.text = `Total Hours: ${totalHours}`;
      statusBarItem.show();
      vscode.window.showInformationMessage(`Total Hours: ${totalHours}`);
    } else {
      vscode.window.showInformationMessage('Not a markdown file');
    }
  });
  context.subscriptions.push(disposable);

  vscode.workspace.onDidSaveTextDocument(async (document) => {
    if (isMarkdownDocument(document)) {
      try {
        // Always read from disk after save
        const diskDoc = await vscode.workspace.openTextDocument(document.uri);
        const totalHours = calculateTotalHours(diskDoc.getText());
        statusBarItem.text = `Total Hours: ${totalHours}`;
        statusBarItem.show();
        vscode.window.showInformationMessage(`Total Hours: ${totalHours}`);
      } catch (err) {
        console.error(`Sum Hours MD Error: Could not read file after save: ${err}`);
      }
    }
  });

  // Show status bar if a markdown file is opened
  vscode.workspace.onDidOpenTextDocument((document) => {
    if (isMarkdownDocument(document)) {
      const totalHours = calculateTotalHours(document.getText());
      statusBarItem.text = `Total Hours: ${totalHours}`;
      statusBarItem.show();
    }
  });

  // Hide status bar when active editor changes to non-markdown or is closed
  vscode.window.onDidChangeActiveTextEditor((editor) => {
    if (!editor || !isMarkdownDocument(editor.document)) {
      statusBarItem.hide();
    } else {
      const totalHours = calculateTotalHours(editor.document.getText());
      statusBarItem.text = `Total Hours: ${totalHours}`;
      statusBarItem.show();
    }
  });
}

export function deactivate() {}

function isMarkdownDocument(document: vscode.TextDocument): boolean {
  return document.languageId === 'markdown' || document.fileName.endsWith('.md');
}

// Helper function to calculate total hours from markdown text
function calculateTotalHours(text: string): number {
  // Only sum numbers in markdown headings like "## ... 2 hours"
  const regex = /## .*?(\d+)\s*hours/g;
  let total = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    total += parseInt(match[1], 10);
  }
  return total;
}