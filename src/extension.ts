import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  let disposable = vscode.commands.registerCommand('extension.sumHours', () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) { return; }

    const text = editor.document.getText();
    const regex = /## .*?(\d+)\s*hours/g;
    let match;
    let total = 0;

    while ((match = regex.exec(text)) !== null) {
      total += parseInt(match[1], 10);
    }

    vscode.window.showInformationMessage(`Total hours: ${total}`);
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
