# pandas 3 (Copy-on-Write): chained assignment no longer changes the frame.
import warnings
import pandas as pd
warnings.simplefilter("ignore")

df = pd.read_csv("customers.csv", usecols=["customer_id", "city"]).head(3)
df.loc[1, "city"] = None
df["city"].fillna("Unknown", inplace=True)        # chained: changes a temporary copy
print("after chained fillna :", df["city"].isna().sum(), "missing")
df["city"] = df["city"].fillna("Unknown")          # assign the result back
print("after assigning back :", df["city"].isna().sum(), "missing")
print("pandas", pd.__version__)
