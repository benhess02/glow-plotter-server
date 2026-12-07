type PlotStatus = "QUEUED" | "PLOTTING" | "FINISHED";

type Plot = {
    id: string,
    author: string,
    name: string,
    status: PlotStatus,
    time: number
};

const plotQueueBox = document.querySelector<HTMLDivElement>("#plot-queue")!;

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

refreshPlotQueue();

setInterval(() => refreshPlotQueue(), 5000);