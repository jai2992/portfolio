const projects = {
  "voice-robot": {
    category: "Robotics · Featured project",
    title: "Voice-controlled pick-and-place robot",
    summary: "An offline robot that takes a spoken request, identifies the object and destination, and carries out the pick-and-place task on TI hardware.",
    stack: ["TI AM62D + AM62A", "ROS 2", "TIDL", "BERT-tiny", "YOLO", "CAN", "React"],
    problem: [
      "Run audio capture, speech recognition, command understanding, 3D vision, and arm control at the edge. The initial language-model approach took roughly 14 seconds to resolve a command in the TI demo comparison."
    ],
    work: [
      "I owned command understanding and robot orchestration. I replaced the llama.cpp model with a fine-tuned, int8 BERT-tiny intent classifier and word tagger. It resolves fields such as object, color, and destination, which the system matches against the objects and zones detected by the camera.",
      "I prototyped the detection path with a TIDL inference server connected to containerized ROS 2 nodes through ZeroMQ. In the later two-board TI demo, the AM62D handled audio, BERT, and the arm driver. The AM62A ran RealSense vision, TIDL object detection, and manipulation planning. ROS 2 DDS connected the boards, and USB-CAN connected the AM62D to the PiperX arm."
    ],
    result: [
      "The TI demo measured about 50 ms from transcript to robot command on the AM62D A53 cores. The AM62A detection prototype in the portfolio brief measured 800 ms before TIDL offload and 42 ms afterward. The TI demo used a separate YOLO26n configuration and reported about 600 ms for 640 × 640 inference.",
      "The demo’s compute and movement stages added up to about 13 seconds with the arm at half speed. Those measurements excluded speaking time and the end-of-speech wait."
    ],
    diagram: {
      title: "Two-board TI demo",
      steps: [
        ["AM62D · C7x", "Wake word and QuartzNet speech recognition"],
        ["AM62D · A53", "BERT-tiny resolves the transcript"],
        ["AM62A", "RealSense, TIDL YOLO, and motion planning"],
        ["AM62D → arm", "PiperX movement over USB-CAN"]
      ]
    },
    benchmark: {
      title: "TI demo · Command-parsing time",
      rows: [["0.6B LLM", "≈14 s", 14000], ["BERT-tiny", "≈50 ms", 50]],
      note: "Transcript-to-command latency on AM62D. Speech recognition and arm motion are separate stages."
    },
    sources: ["TI Demo, pp. 3–5, 12–16", "Portfolio brief, AM62A prototype timings and individual contributions"]
  },
  chess: {
    category: "Robotics · Computer vision",
    title: "Chess-playing robot",
    summary: "A physical chess system that detects moves from camera images, consults Stockfish, and executes a reply with a robot arm.",
    stack: ["ArUco", "Pretrained YOLOv8", "Stockfish", "python-chess", "ROS 2", "AgileX"],
    problem: [
      "Translate a human move on a physical board into coordinates and a legal game state, then carry out the engine’s response in the robot’s coordinate frame."
    ],
    work: [
      "I used four ArUco markers to locate the board corners and derive the eight-by-eight grid. Pretrained YOLOv8 provided piece detections for square occupancy. Comparing occupancy between successive board states identifies the source and destination of a move.",
      "I integrated python-chess with Stockfish to maintain the game state and pick a reply. The robot uses calibrated depth and the square coordinates to move a piece from its source square to its destination, then checks the updated board."
    ],
    result: [
      "The resulting pipeline connects board detection, move recognition, game logic, and ROS 2 motion on an AgileX robot."
    ],
    diagram: {
      title: "From board state to physical move",
      steps: [
        ["Measure", "Find board corners with ArUco"],
        ["Detect", "Compare square occupancy"],
        ["Decide", "Update the game and query Stockfish"],
        ["Act", "Pick, place, and validate the move"]
      ]
    },
    sources: ["Marker Detection, pp. 1–5", "Portfolio brief, model and robot integration"]
  },
  tidl: {
    category: "Edge inference · Model compilation",
    title: "TIDL model optimization",
    summary: "Adapting neural networks outside TI’s model zoo for the C7x accelerator.",
    stack: ["TI TIDL", "C7x", "AM62A", "ONNX", "TFLite"],
    problem: [
      "Models that work on a workstation can fail accelerator import because of unsupported operators or input shapes. The goal was to preserve the intended computation while compiling it for the target."
    ],
    work: [
      "I used fixed input shapes and adapted operators where TIDL import required a change. One example was replacing an incompatible depthwise convolution with a supported grouped-convolution configuration.",
      "I moved the YOLO prototype to TIDL on the AM62A. The later TI demo used TIDL for a different detector, YOLO26n, on the AM62A’s C7x DSP and matrix accelerator."
    ],
    result: [
      "The portfolio brief records 800 ms before offload and 42 ms after offload for the AM62A prototype. The separate TI demo reports roughly 600 ms for YOLO26n at 640 × 640."
    ],
    diagram: {
      title: "Example graph adaptation",
      steps: [
        ["Before", "Graph with an incompatible depthwise convolution"],
        ["Adapt", "Set the input shape and use a supported grouped convolution"],
        ["After", "Compile the adapted graph for TIDL"]
      ]
    },
    benchmark: {
      title: "AM62A prototype · YOLO inference",
      rows: [["Before TIDL", "800 ms", 800], ["With TIDL", "42 ms", 42]],
      note: "Timings for the prototype described in the portfolio brief."
    },
    sources: ["Portfolio brief, compilation and prototype benchmark", "TI Demo, pp. 4–5 and 15, for the separate YOLO26n setup"]
  },
  "audio-tvm": {
    category: "Embedded audio · Graph compilation",
    title: "Audio signal-chain prototyping",
    summary: "A drag-and-drop audio tool with a live ML component and a prototype compiler path to embedded targets.",
    stack: ["SysConfig", "Apache TVM", "Relay IR", "C", "TensorFlow runtime", "UART"],
    problem: [
      "Let users build audio signal chains visually and try them on an edge device, including an audio classifier as a graph component."
    ],
    work: [
      "I integrated a TensorFlow-runtime spoken-digit classifier into the live signal chain and used UART for device control. For the compilation prototype, I worked with SysConfig module descriptions, ports, and C templates.",
      "The compilation flow parses the configured graph into Relay IR. TVM optimizes the graph and exports scheduling and buffer information as JSON. A code generation step then produces C execution calls and wires the buffers for a target build."
    ],
    result: [
      "The prototype shows how a visual graph can produce a compilable embedded binary, alongside a live signal-chain tool that can host an ML component."
    ],
    diagram: {
      title: "Graph compilation flow",
      steps: [
        ["Configure", "SysConfig graph and module templates"],
        ["Parse", "Convert graph connections to Relay IR"],
        ["Optimize", "Export schedule and buffer metadata"],
        ["Build", "Generate C, compile, and link"]
      ]
    },
    sources: ["Audio-TVM, pp. 1–5", "Portfolio brief, live classifier and UART integration"]
  },
  freertos: {
    category: "Embedded ML · Feasibility prototype",
    title: "ML on C7x under FreeRTOS",
    summary: "A standalone model deployment that established the feasibility of running compiled ML on the C7x DSP under FreeRTOS.",
    stack: ["Apache TVM", "C backend", "C7x", "FreeRTOS"],
    problem: [
      "Determine whether a compiled model could run directly on a C7x DSP in a standalone FreeRTOS application."
    ],
    work: [
      "I compiled a model through TVM’s C backend, linked the generated model code into a standalone application, and ran it on the C7x under FreeRTOS."
    ],
    result: [
      "The feasibility prototype informed the team’s general-purpose DSP runtime. The team’s later TI demo showed QuartzNet inference around 0.9 s on C7x compared with around 1.8 s on A53, using a four-second audio window."
    ],
    diagram: {
      title: "Feasibility prototype",
      steps: [
        ["Compile", "Export model code with TVM’s C backend"],
        ["Link", "Build a standalone FreeRTOS application"],
        ["Run", "Execute the model on C7x"]
      ]
    },
    sources: ["Portfolio brief, standalone feasibility prototype", "TI Demo, pp. 9–12, for the later team runtime and measurement"]
  },
  "datasheet-rag": {
    category: "Local RAG · Technical documentation",
    title: "TI datasheet chatbot",
    summary: "A local question-answering tool for searching TI datasheets and application notes with links back to source material.",
    stack: ["Vision-language model", "ChromaDB", "BM25", "Cross-encoder", "Local LLM"],
    problem: [
      "Make a large documentation corpus searchable when answers may be buried in tables, figures, or register names."
    ],
    work: [
      "The ingestion pipeline renders PDF pages and uses a vision-language model to extract Markdown. Section-aware chunks are stored with embeddings in ChromaDB. Hybrid search combines semantic matches with BM25 keyword matches, and a cross-encoder reranks the candidates before a local model generates the answer.",
      "The assistant links answers to the relevant PDF pages. The documented tuning flow uses a local function-calling model to propose setting changes for human review."
    ],
    result: [
      "The portfolio brief describes a corpus of more than 20,000 pages. On a separate 41-question CPU-only evaluation reported in the RAG deck, moving from vector-only retrieval to hybrid retrieval with larger chunks raised the datasheet answer-accuracy score from 0.378 to 0.478 and retrieval recall from 0.656 to 0.775."
    ],
    diagram: {
      title: "From PDF page to cited answer",
      steps: [
        ["Extract", "PDF pages to Markdown with a VLM"],
        ["Index", "Section-aware chunks in ChromaDB"],
        ["Retrieve", "Vector search and BM25, then rerank"],
        ["Answer", "Local generation with PDF page links"]
      ]
    },
    sources: ["RAG Datasheet Agentic, retrieval, evaluation, and tuning sections", "Portfolio brief, indexed corpus size"]
  },
  "mic-array": {
    category: "Embedded Linux · Hardware bring-up",
    title: "8-channel mic array bring-up",
    summary: "Bringing up PDM microphone capture on the AM62A before scaling to multichannel audio for beamforming.",
    stack: ["AM62A", "TIDA-060054", "PCMD3180", "McASP", "I²C", "ALSA"],
    problem: [
      "Bring PDM microphone data into the AM62A through a TDM interface and establish a capture path that can scale to an eight-channel array."
    ],
    work: [
      "The documented first bring-up used the TIDA-060054 board with a PCMD3180 audio ADC and one PDM microphone. The TIDA board provided clocks and frame sync, the AM62A McASP received the data, and ALSA captured the stream.",
      "The next documented milestone calls for eight TDM slots at 16 kHz and 16 bits, then transferring the captured audio to the C7x for beamforming. The portfolio brief also describes device-tree work, I²C configuration, and a Python tuning interface."
    ],
    result: [
      "The bring-up deck confirms single-channel 48 kHz, 32-bit mono ALSA capture. It describes eight-channel capture and the beamforming display as planned follow-on work."
    ],
    diagram: {
      title: "Confirmed single-channel capture path",
      steps: [
        ["Input", "PDM MEMS microphone"],
        ["Convert", "TIDA-060054 and PCMD3180"],
        ["Receive", "AM62A McASP over TDM"],
        ["Capture", "Single-channel ALSA audio"]
      ]
    },
    sources: ["AM62A 8-Mic TDM Bring-up, pp. 1–3", "Portfolio brief, software integration work"]
  }
};

const container = document.querySelector("#case-study");
const key = new URLSearchParams(window.location.search).get("case");

if (Object.hasOwn(projects, key)) {
  const project = projects[key];
  const keys = Object.keys(projects);
  const nextKey = keys[(keys.indexOf(key) + 1) % keys.length];
  document.title = project.title + " | Jaiguru L";

  container.append(
    element("header", "case-header",
      element("p", "section-label mono", project.category),
      element("h1", "", project.title),
      element("p", "case-summary", project.summary),
      element("ul", "tags", ...project.stack.map((item) => element("li", "", item)))
    ),
    caseSection("Problem", project.problem),
    caseSection("What I did", project.work),
    architecture(project.diagram),
    caseSection("Result", project.result)
  );

  if (project.benchmark) container.append(benchmark(project.benchmark));

  container.append(
    element("section", "case-section",
      element("h2", "", "References"),
      element("ul", "case-list", ...project.sources.map((source) => element("li", "", source)))
    ),
    element("div", "case-next", nextLink(nextKey))
  );
} else {
  container.append(
    element("h1", "", "Project unavailable"),
    caseSection("Selected projects", ["Use the portfolio’s project list to open a case study."])
  );
}

function element(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

function caseSection(title, paragraphs) {
  return element("section", "case-section",
    element("h2", "", title),
    ...paragraphs.map((paragraph) => element("p", "", paragraph))
  );
}

function architecture(diagram) {
  const steps = diagram.steps.map(([heading, description]) =>
    element("li", "", element("span", "mono", heading), description)
  );

  return element("figure", "case-diagram",
    element("figcaption", "diagram-title mono", diagram.title),
    element("ol", "", ...steps)
  );
}

function benchmark(data) {
  const fastestScale = Math.max(...data.rows.map((row) => row[2]));
  const list = element("dl", "");
  for (const [name, time, value] of data.rows) {
    const fill = element("span", "case-bar-fill");
    fill.style.width = (100 * value / fastestScale) + "%";
    const track = element("span", "case-bar-track", fill);
    track.setAttribute("aria-hidden", "true");
    list.append(element("dt", "", element("span", "", name), track), element("dd", "mono", time));
  }

  return element("figure", "case-bars",
    element("figcaption", "diagram-title mono", data.title),
    list,
    element("p", "case-footnote", data.note)
  );
}

function nextLink(projectKey) {
  const link = element("a", "text-link", "Next project: " + projects[projectKey].title);
  link.href = "project.html?case=" + projectKey;
  return link;
}
