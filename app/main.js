import { dotnet } from './_framework/dotnet.js';
const key = 'study-space-feasibility.v1';
const status = document.querySelector('#storage-status');
const ready = 'Guest data is saved in this browser. Clearing site data removes it.';
let snapshot = null;
let readFailed = false;
function message(text, warning = false) {
    status.textContent = text;
    status.classList.toggle('warning', warning);
}
message(ready);
globalThis.studyGuest = {
    read: () => {
        try {
            snapshot = localStorage.getItem(key);
            if (snapshot !== null) {
                const data = JSON.parse(snapshot);
                if (data?.Version !== 1 || !data.Focus?.Settings || !Array.isArray(data.Tasks?.Tasks))
                    throw Error('Invalid guest workspace');
            }
            return snapshot;
        } catch {
            readFailed = true;
            message('Saved data could not be opened. This tab cannot save. Check browser storage and reload.', true);
            return null;
        }
    },
    pickBackup: () => new Promise(resolve => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.style.display = 'none';
        document.body.append(input);
        function done(value) { input.remove(); resolve(value); }
        input.addEventListener('cancel', () => done(null), { once: true });
        input.addEventListener('change', async () => {
            const file = input.files[0];
            if (!file) return done(null);
            if (file.size > 4 * 1024 * 1024) return done('');
            try { done(await file.text()); } catch { done(''); }
        }, { once: true });
        try { input.click(); } catch { done(''); }
    }),
    downloadBackup: (name, json) => {
        try {
            const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = name;
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            return true;
        } catch { return false; }
    },
    hasRecovery: () => {
        try { return localStorage.getItem(key + '.before-import') !== null; }
        catch { return false; }
    },
    downloadRecovery: () => {
        try {
            const value = localStorage.getItem(key + '.before-import');
            return value !== null && globalThis.studyGuest.downloadBackup('StudySpace-before-import.json', value);
        } catch { return false; }
    },
    replaceBackup: (value) => {
        if (readFailed || snapshot === null) return false;
        try {
            if (localStorage.getItem(key) !== snapshot) return false;
            localStorage.setItem(key + '.before-import', snapshot);
            return globalThis.studyGuest.write(value);
        } catch { return false; }
    },

    write: (value) => {
        if (readFailed) return false;
        try {
            if (localStorage.getItem(key) !== snapshot) {
                message('Data changed in another tab. Changes here were not saved. Review them before reloading.', true);
                return false;
            }
            if (value !== snapshot) localStorage.setItem(key, value);
            snapshot = value;
            message(ready);
            return true;
        } catch {
            message('Changes not saved. Keep this tab open and check browser storage; saving will retry.', true);
            return false;
        }
    }
};
const runtime = await dotnet.create();
await runtime.runMain(runtime.getConfig().mainAssemblyName, []);

