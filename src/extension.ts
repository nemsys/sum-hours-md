import * as vscode from 'vscode';

let statusBarItem: vscode.StatusBarItem;
let outputChannel: vscode.OutputChannel;

export function activate(context: vscode.ExtensionContext) {
  outputChannel = vscode.window.createOutputChannel('Sum Hours MD');
  context.subscriptions.push(outputChannel);

  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  context.subscriptions.push(statusBarItem);

  let disposable = vscode.commands.registerCommand('sum-hours-md.showTotalHours', () => {
    const editor = vscode.window.activeTextEditor;
    if (editor && isMarkdownDocument(editor.document)) {
      const totalHours = calculateTotalHours(editor.document.getText());
      statusBarItem.text = `Total Hours: ${totalHours}`;
      statusBarItem.show();
      outputChannel.appendLine(`Command triggered: Total Hours: ${totalHours}`);
      outputChannel.show(true);
      vscode.window.showInformationMessage(`Total Hours: ${totalHours}`); // <-- show popup
    } else {
      outputChannel.appendLine('Command triggered: Not a markdown file');
      outputChannel.show(true);
      vscode.window.showInformationMessage('Not a markdown file'); // <-- show popup
    }
  });
  context.subscriptions.push(disposable);

  vscode.workspace.onDidSaveTextDocument(async (document) => {
    outputChannel.appendLine(`File saved: ${document.fileName}, languageId: ${document.languageId}`);
    if (isMarkdownDocument(document)) {
      try {
        // Always read from disk after save
        const diskDoc = await vscode.workspace.openTextDocument(document.uri);
        const totalHours = calculateTotalHours(diskDoc.getText());
        statusBarItem.text = `Total Hours: ${totalHours}`;
        statusBarItem.show();
        outputChannel.appendLine(`Markdown saved: Total Hours: ${totalHours}`);
        outputChannel.show(true);
      } catch (err) {
        outputChannel.appendLine(`Error reading file after save: ${err}`);
        outputChannel.show(true);
      }
    } else {
      outputChannel.appendLine('Saved file is not markdown.');
      outputChannel.show(true);
    }
  });

  // Show status bar if a markdown file is opened
  vscode.workspace.onDidOpenTextDocument((document) => {
    if (isMarkdownDocument(document)) {
      const totalHours = calculateTotalHours(document.getText());
      statusBarItem.text = `Total Hours: ${totalHours}`;
      statusBarItem.show();
      outputChannel.appendLine(`Markdown opened: Total Hours: ${totalHours}`);
      outputChannel.show(true);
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
