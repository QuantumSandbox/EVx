import os
import click
from ml.soh_model import train_soh_model
from config import MODEL_DIR


@click.command()
@click.option("--chemistry", default="NMC", help="Chemistry type (NMC, LFP, LTO)")
def main(chemistry: str):
    print(f"Training SoH model for {chemistry}...")
    result = train_soh_model(chemistry)
    print(f"Done — CV MAE: {result['cv_mae']:.2f}%")
    print(f"Model saved to {MODEL_DIR}/soh_{chemistry}.pkl")


if __name__ == "__main__":
    main()