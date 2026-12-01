import { App, debounce, PluginSettingTab, Setting } from 'obsidian';
import FolderCountPlugin from './main';

export interface FolderCountSettings {
    includedFolders: string[];  // paths/patterns of folders to show counts for; empty = show all
    showAllNumbers: boolean;    // keep showing counts on expanded folders
    excludeIndexNotes: boolean; // exclude files named 'index' or matching their parent folder
}

export const DEFAULT_SETTINGS: FolderCountSettings = {
    includedFolders: [],
    showAllNumbers: false,
    excludeIndexNotes: false,
};

export class FolderCountSettingTab extends PluginSettingTab {
    plugin: FolderCountPlugin;

    constructor(app: App, plugin: FolderCountPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();
        containerEl.createEl('h2', { text: 'Chosen Folder Count' });

        new Setting(containerEl)
            .setName('Folders to count')
            .setDesc(
                createFragment((f) => {
                    f.appendText('One folder path per line (e.g. ');
                    f.createEl('code', { text: 'blogosphere/content' });
                    f.appendText('). Leave empty to show counts on all folders.')
                })
            )
            .addTextArea((text) => {
                const onChange = debounce(async (value: string) => {
                    this.plugin.settings.includedFolders = value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter((s) => s.length > 0);
                    await this.plugin.saveSettings();
                    this.plugin.reloadCount();
                }, 500, true);

                text.setPlaceholder('Leave empty to count all folders')
                    .setValue(this.plugin.settings.includedFolders.join('\n'))
                    .onChange(onChange);
                text.inputEl.rows = 10;
                text.inputEl.cols = 30;
                text.inputEl.style.fontFamily = 'monospace';
                text.inputEl.style.fontSize = '12px';
            });

        new Setting(containerEl)
            .setName('Exclude index-style notes')
            .setDesc(
                createFragment((f) => {
                    f.appendText('Do not count files named ');
                    f.createEl('code', { text: 'index' });
                    f.appendText(' or files whose name matches their parent folder.');
                })
            )
            .addToggle((toggle) =>
                toggle.setValue(this.plugin.settings.excludeIndexNotes).onChange(async (value) => {
                    this.plugin.settings.excludeIndexNotes = value;
                    await this.plugin.saveSettings();
                    this.plugin.reloadCount();
                })
            );

        new Setting(containerEl)
            .setName('Always show numbers')
            .setDesc('Show counts even when a folder is expanded (not just when collapsed).')
            .addToggle((toggle) =>
                toggle.setValue(this.plugin.settings.showAllNumbers).onChange((value) => {
                    document.body.toggleClass('oz-show-all-num', value);
                    this.plugin.settings.showAllNumbers = value;
                    this.plugin.saveSettings();
                })
            );

        new Setting(containerEl)
            .setName('Wildcard syntax')
            .setDesc(
                createFragment((f) => {
                    f.createEl('code', { text: 'folder/name' });
                    f.appendText(' — exact match');
                    f.createEl('br');
                    f.createEl('code', { text: 'folder/*' });
                    f.appendText(' — direct children only');
                    f.createEl('br');
                    f.createEl('code', { text: 'folder/**' });
                    f.appendText(' — all descendants at any depth');
                })
            );
    }
}
