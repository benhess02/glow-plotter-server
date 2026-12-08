import { basicSetup } from "codemirror";
import { EditorView } from "@codemirror/view";
import { json } from "@codemirror/lang-json";
import { oneDarkTheme } from "@codemirror/theme-one-dark";

type PlotStatus = "QUEUED" | "PLOTTING" | "FINISHED";

type Plot = {
    id: string,
    author: string,
    name: string,
    status: PlotStatus,
    time: number
};

const editorContainer = document.querySelector<HTMLDivElement>("#editor-container")!;
const editorRoot = document.querySelector<HTMLDivElement>("#editor-root")!;
const submitBtn = document.querySelector<HTMLButtonElement>("#submit-btn")!;

const plotQueueBox = document.querySelector<HTMLDivElement>("#plot-queue")!;

const horizontalSplitter = document.querySelector<HTMLDivElement>("#horizontal-splitter")!;
const divider = document.querySelector<HTMLDivElement>(".divider")!;

let isDragging = false;

const DEFAULT_PLOT = `{
	"name": "A Very Cool Plot",
    "commands": [
        {
            "op": "move",
            "x": -0.5,
            "y": -0.5,
            "z": -1
        },
        {
            "op": "set_color",
            "r": 0,
            "g": 255,
            "b": 0
        },
        {
            "op": "move",
            "x": -0.5,
            "y": -0.5,
            "z": 0
        },
        {
            "op": "move",
            "x": 0.5,
            "y": -0.5,
            "z": 0
        },
        {
            "op": "move",
            "x": 0.5,
            "y": -0.5,
            "z": -1
        },
        {
            "op": "move",
            "x": -0.5,
            "y": -0.5,
            "z": -1
        }
    ]
}`;

async function getPlots(): Promise<Plot[]> {
    let res = await fetch(`./api/plots`);
    return <Plot[]>(await res.json());
}

function updatePlotQueueUI(plots: Plot[]) {
    plotQueueBox.innerHTML = "";
    for (let i = plots.length - 1; i >= 0; i--) {
        let plotTitleBox = document.createElement("div");
        plotTitleBox.classList.add("plot-title");
        plotTitleBox.innerText = plots[i].name;

        let plotAuthorBox = document.createElement("div");
        plotAuthorBox.classList.add("plot-subtitle");
        plotAuthorBox.innerText = plots[i].author;

        let plotTimeBox = document.createElement("div");
        plotTimeBox.classList.add("plot-subtitle");
        plotTimeBox.innerText = new Date(plots[i].time * 1000).toLocaleString();

        let plotStatusBox = document.createElement("div");
        plotStatusBox.classList.add("plot-status", plots[i].status.toLowerCase());
        plotStatusBox.innerText = plots[i].status;

        let plotBox = document.createElement("div");
        plotBox.classList.add("plot");
        plotBox.appendChild(plotTitleBox);
        plotBox.appendChild(plotAuthorBox);
        plotBox.appendChild(plotTimeBox);
        plotBox.appendChild(plotStatusBox);

        if (plots[i].status == "FINISHED") {
            let plotImage = document.createElement("img");
            plotImage.src = `./api/image/${plots[i].id}`;

            let plotImageLink = document.createElement("a");
            plotImageLink.href = `./api/image/${plots[i].id}`;
            plotImageLink.target = "blank";
            plotImageLink.appendChild(plotImage);

            plotBox.appendChild(plotImageLink);
        }

        plotQueueBox.appendChild(plotBox);
    }
}

async function refreshPlotQueue() {
    let plots = await getPlots();
    updatePlotQueueUI(plots);
}

const view = new EditorView({
    doc: DEFAULT_PLOT,
    parent: editorRoot,
    extensions: [basicSetup, json(), oneDarkTheme]
})

refreshPlotQueue();

submitBtn.addEventListener("click", (ev) => {
    submitBtn.disabled = true;
    submitBtn.innerText = "Sending...";

    fetch("/api/submit", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: view.state.doc.toString()
    }).finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerText = "Submit";
        refreshPlotQueue();
    });
});

setInterval(() => refreshPlotQueue(), 5000);

divider.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    isDragging = true;
    divider.setPointerCapture(ev.pointerId);
});

divider.addEventListener("pointerup", (ev) => {
    if (isDragging) {
        divider.releasePointerCapture(ev.pointerId);
        isDragging = false;
    }
});

document.addEventListener("pointermove", (ev) => {
    if (isDragging) {
        let ratio = (ev.clientX - horizontalSplitter.clientLeft) / horizontalSplitter.clientWidth;
        editorContainer.style.flexBasis = `${(ratio * 100).toPrecision(3)}%`;
    }
});
