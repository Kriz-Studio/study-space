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
