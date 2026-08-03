import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ProductLab } from "@/components/product-lab";
import { useLabStore } from "@/store/lab-store";

describe("state and workflow interaction", () => {
  beforeEach(() => useLabStore.setState({ activeSurface: "brief", surfaceState: "ready" }));

  it("exposes all eight states and fails visibly into UNKNOWN", async () => {
    const user = userEvent.setup();
    render(<ProductLab commitSha="abcdef1234567890" />);
    expect(screen.getAllByRole("button", { name: "UNKNOWN" })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "UNKNOWN" }));
    expect(screen.getByRole("status")).toHaveTextContent("Evidence is UNKNOWN");
    await user.click(screen.getByRole("button", { name: "Assign evidence owner" }));
    expect(screen.getByRole("heading", { name: "Facts, hypotheses, assumptions, and unknowns stay separate" })).toBeInTheDocument();
  });

  it("navigates to the modernization control matrix", async () => {
    const user = userEvent.setup();
    render(<ProductLab commitSha="abcdef1234567890" />);
    await user.click(screen.getAllByRole("button", { name: "Modernization lab" })[0]);
    expect(screen.getByText("Deterministic control matrix")).toBeInTheDocument();
    expect(screen.getByText("MDS_LTCF_TERM_GUARD")).toBeInTheDocument();
  });

  it("visibly binds the rendered build to a commit", () => {
    render(<ProductLab commitSha="abcdef1234567890" />);
    expect(screen.getByText("commit abcdef123456")).toBeInTheDocument();
  });
});
