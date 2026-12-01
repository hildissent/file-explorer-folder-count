/**
 * File Explorer Folder Count
 * Shows note counts in the file explorer for user-specified folders only.
 *
 * Core DOM manipulation and vault event handling adapted from:
 *   file-explorer-note-count by Ozan Tellioglu (MIT)
 *   https://github.com/ozntel/file-explorer-note-count
 */

import './styles/patch.css';

import { withSubfolderClass, doWithFileExplorer, AbstractFileFilter } from 'misc';
import { around } from 'monkey-around';
import { FileExplorer, Plugin, TFile } from 'obsidian';
import { VaultHandler } from 'vault-handler';

import { setupCount } from './folder-count';
import { DEFAULT_SETTINGS, FolderCountSettingTab } from './settings';

export default class FolderCountPlugin extends Plugin {
    settings = DEFAULT_SETTINGS;
    fileExplorer?: FileExplorer;
    vaultHandler = new VaultHandler(this);

    async onload() {
        console.log('loading FolderCountPlugin');
        await this.loadSettings();
        this.addSettingTab(new FolderCountSettingTab(this.app, this));
        this.app.workspace.onLayoutReady(this.initialize);
    }

    onunload() {
        console.log('unloading FolderCountPlugin');
        this.initialize(true);
    }

    async loadSettings() {
        this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }

    initialize = (revert = false) => {
        const plugin = this;

        const getViewHandler = (revert: boolean) => (view: FileExplorer) => {
            this.fileExplorer = view;
            setupCount(this, revert);

            if (!revert) {
                this.vaultHandler.registerVaultEvent();
                if (this.settings.showAllNumbers) document.body.addClass('oz-show-all-num');
                this.register(
                    around(view, {
                        onClose: (next) =>
                            function (this: FileExplorer) {
                                setTimeout(() => doWithFileExplorer(plugin, getViewHandler(false)), 1e3);
                                return next.apply(this);
                            },
                    })
                );
            } else {
                for (const el of document.getElementsByClassName(withSubfolderClass)) {
                    el.removeClass(withSubfolderClass);
                }
                document.body.removeClass('oz-show-all-num');
            }
        };

        doWithFileExplorer(plugin, getViewHandler(revert));
    };

    reloadCount() {
        setupCount(this);
    }

    get fileFilter(): AbstractFileFilter {
        return (af) => {
            if (!(af instanceof TFile) || af.extension !== 'md') return false;
            if (this.settings.excludeIndexNotes) {
                if (af.basename.toLowerCase() === 'index') return false;
                if (af.parent && af.basename === af.parent.name) return false;
            }
            return true;
        };
    }
}
