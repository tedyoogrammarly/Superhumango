import { render, screen } from "@testing-library/react";

import Page from "@/app/page";

describe("home page", () => {
  it("renders the Atmos product identity", () => {
    render(<Page />);

    expect(screen.getByText("Atmos")).toBeInTheDocument();
  });
});
