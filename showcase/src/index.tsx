// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import "@com.mgmtp.a12.widgets/widgets-core/styles/basic.css";

import { createRoot } from "react-dom/client";
import { HashRouter as Router } from "react-router-dom";

import { Application } from "./views/application.js";
import { ConfigContextProvider, QueryContextProvider } from "./views/contexts/index.js";

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
createRoot(document.getElementById("root")!).render(
	<Router>
		<ConfigContextProvider>
			<QueryContextProvider>
				<Application />
			</QueryContextProvider>
		</ConfigContextProvider>
	</Router>
);
declare let module: any;

if (module.hot) {
	module.hot.accept();
}
